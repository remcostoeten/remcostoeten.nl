import {
    dedupeLines,
    isEmptyLine,
    joinLines,
    splitLines
} from '../../remove-duplicate-lines/utils/remove-duplicate-lines'

export type SortMode = 'ascending' | 'descending' | 'natural' | 'length' | 'reverse' | 'shuffle'

type SortOptions = {
    mode: SortMode
    ignoreCase: boolean
    removeEmpty: boolean
    removeDuplicates: boolean
    seed: number
}

type SortResult = {
    output: string
    duplicatesRemoved: number
    emptyRemoved: number
}

function createRandom(seed: number): () => number {
    let state = seed >>> 0
    return () => {
        state = (state + 0x6d2b79f5) >>> 0
        let value = state
        value = Math.imul(value ^ (value >>> 15), value | 1)
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61)
        return ((value ^ (value >>> 14)) >>> 0) / 4294967296
    }
}

/**
 * @name shuffleLines
 * @description Returns the lines in a random order that is fixed for a given seed, so the result stays stable while the input is edited.
 * @example shuffleLines(["a", "b", "c"], 42)
 */
export function shuffleLines(lines: readonly string[], seed: number): string[] {
    const shuffled = [...lines]
    const random = createRandom(seed)
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(random() * (index + 1))
        ;[shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]]
    }
    return shuffled
}

function createCollator(numeric: boolean, ignoreCase: boolean): Intl.Collator {
    return new Intl.Collator(undefined, {
        numeric,
        sensitivity: ignoreCase ? 'accent' : 'variant',
        caseFirst: ignoreCase ? 'false' : 'upper'
    })
}

/**
 * @name orderLines
 * @description Orders lines alphabetically, in natural numeric order, by length, reversed or shuffled. Sorting is stable, so lines that compare equal keep their input order.
 * @example orderLines(["item 10", "item 2"], "natural", false, 0) // ["item 2", "item 10"]
 */
export function orderLines(
    lines: readonly string[],
    mode: SortMode,
    ignoreCase: boolean,
    seed: number
): string[] {
    if (mode === 'reverse') return [...lines].reverse()
    if (mode === 'shuffle') return shuffleLines(lines, seed)
    if (mode === 'length') return [...lines].sort((a, b) => a.length - b.length)

    const collator = createCollator(mode === 'natural', ignoreCase)
    if (mode === 'descending') return [...lines].sort((a, b) => collator.compare(b, a))
    return [...lines].sort(collator.compare)
}

/**
 * @name sortLines
 * @description Sorts the lines of a block of text after optionally removing empty and duplicate lines, and reports how many were removed.
 * @example sortLines("b\na", { mode: "ascending", ignoreCase: false, removeEmpty: false, removeDuplicates: false, seed: 1 }).output // "a\nb"
 */
export function sortLines(text: string, options: SortOptions): SortResult {
    const { lines, trailingNewline } = splitLines(text)
    const nonEmpty = options.removeEmpty ? lines.filter((line) => !isEmptyLine(line)) : lines
    const deduped = options.removeDuplicates
        ? dedupeLines(nonEmpty, {
              ignoreCase: options.ignoreCase,
              trimWhitespace: false,
              removeEmpty: false,
              keep: 'first'
          }).lines
        : nonEmpty
    const ordered = orderLines(deduped, options.mode, options.ignoreCase, options.seed)

    return {
        output: joinLines(ordered, trailingNewline),
        duplicatesRemoved: nonEmpty.length - deduped.length,
        emptyRemoved: lines.length - nonEmpty.length
    }
}
