type Findable = {
    id: string
    name: string
    synonyms: readonly string[]
    extra: string
}

type Field = {
    words: readonly string[]
    weight: number
}

const fillers = new Set(
    'a an any empty for have in is my no not of on or state the to with yet you your'.split(' ')
)
const exactFactor = 2
const suggestionLimit = 4

function stem(word: string) {
    return word.length > 3 ? word.replace(/(?:ies|s)$/, '') : word
}

function wordsOf(text: string): readonly string[] {
    const plain = text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
    return plain.match(/[a-z0-9]+/g) ?? []
}

function fieldsOf({ name, synonyms, extra }: Findable): readonly Field[] {
    return [
        { words: wordsOf(name).map(stem), weight: 4 },
        { words: wordsOf(synonyms.join(' ')).map(stem), weight: 2 },
        { words: wordsOf(extra).map(stem), weight: 1 }
    ]
}

function scoreWord(word: string, fields: readonly Field[]) {
    return Math.max(
        ...fields.map(({ words, weight }) => {
            if (words.includes(word)) return weight * exactFactor
            return words.some((candidate) => candidate.startsWith(word)) ? weight : 0
        })
    )
}

function countTerms(items: readonly Findable[]) {
    const terms = new Map<string, { text: string; isName: boolean; uses: number }>()
    for (const { name, synonyms } of items) {
        for (const [place, text] of [name, ...synonyms].entries()) {
            const key = stem(text.toLowerCase())
            const known = terms.get(key) ?? { text, isName: false, uses: 0 }
            terms.set(key, { ...known, isName: known.isName || place === 0, uses: known.uses + 1 })
        }
    }
    return [...terms.values()]
}

function completionsOf(start: string, items: readonly Findable[]) {
    const typed = start.toLowerCase()
    return countTerms(items)
        .filter(({ text }) => {
            const term = text.toLowerCase()
            return term.startsWith(typed) && stem(term) !== stem(typed)
        })
        .toSorted(
            (a, b) =>
                Number(b.isName) - Number(a.isName) ||
                (a.isName
                    ? 0
                    : b.uses - a.uses ||
                      a.text.length - b.text.length ||
                      a.text.localeCompare(b.text))
        )
        .map(({ text }) => text.toLowerCase())
}

/**
 * @name createFinder
 * @description Makes the search of a wall. The find function returns the ids that fit a query, best first, and looks at the name, the synonyms and the extra text. An item has to match as many words of the query as the best one does. The suggest function returns whole queries that start with what is typed: names first in the order of the results, then the synonyms that most items share. After a first word it only suggests words of the items that word finds.
 * @example
 * const { find, suggest } = createFinder([{ id: "cart", name: "Cart", synonyms: ["basket"], extra: "Your cart is empty" }]);
 * find("shopping basket"); // ["cart"]
 * suggest("bas"); // ["basket"]
 */
export function createFinder(items: readonly Findable[]) {
    const index = items.map((item) => ({ id: item.id, fields: fieldsOf(item) }))

    function find(query: string): readonly string[] {
        const typed = wordsOf(query)
        const telling = typed.filter((word) => !fillers.has(word))
        const words = (telling.length > 0 ? telling : typed).map(stem)
        const found = index
            .map(({ id, fields }) => {
                const scores = words
                    .map((word) => scoreWord(word, fields))
                    .filter((score) => score > 0)
                return {
                    id,
                    matched: scores.length,
                    score: scores.reduce((sum, score) => sum + score, 0)
                }
            })
            .filter(({ matched }) => matched > 0)
        const most = Math.max(...found.map(({ matched }) => matched))
        return found
            .filter(({ matched }) => matched === most)
            .toSorted((a, b) => b.score - a.score)
            .map(({ id }) => id)
    }

    function suggest(query: string): readonly string[] {
        const typed = query.trimStart()
        if (!typed) return []
        const ranks = new Map(find(typed).map((id, rank) => [id, rank]))
        const ranked = items.toSorted(
            (a, b) => (ranks.get(a.id) ?? items.length) - (ranks.get(b.id) ?? items.length)
        )
        const whole = completionsOf(typed, ranked)
        const split = typed.lastIndexOf(' ') + 1
        const [before, last] = [typed.slice(0, split), typed.slice(split)]
        if (whole.length > 0 || !before || !last) return whole.slice(0, suggestionLimit)
        const ids = new Set(find(before))
        const found = items.filter(({ id }) => ids.has(id))
        return completionsOf(last, found)
            .filter((text) => !wordsOf(before).includes(text))
            .slice(0, suggestionLimit)
            .map((text) => before.toLowerCase() + text)
    }

    return { find, suggest }
}
