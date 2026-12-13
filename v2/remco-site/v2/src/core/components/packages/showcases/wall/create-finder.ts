export type Findable = {
  id: string;
  name: string;
  synonyms: readonly string[];
  extra: string;
};

type Field = {
  words: readonly string[];
  weight: number;
};

const fillers = new Set(
  "a an any empty for have in is my no not of on or state the to with yet you your".split(" "),
);
const exactFactor = 2;

function stem(word: string) {
  return word.length > 3 ? word.replace(/(?:ies|s)$/, "") : word;
}

function wordsOf(text: string) {
  const plain = text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
  return plain.match(/[a-z0-9]+/g) ?? [];
}

function fieldsOf({ name, synonyms, extra }: Findable): readonly Field[] {
  return [
    { words: wordsOf(name).map(stem), weight: 4 },
    { words: wordsOf(synonyms.join(" ")).map(stem), weight: 2 },
    { words: wordsOf(extra).map(stem), weight: 1 },
  ];
}

function scoreWord(word: string, fields: readonly Field[]) {
  return Math.max(
    ...fields.map(({ words, weight }) => {
      if (words.includes(word)) return weight * exactFactor;
      return words.some((candidate) => candidate.startsWith(word)) ? weight : 0;
    }),
  );
}

/**
 * @name createFinder
 * @description Makes the search of a wall. It returns the ids that fit a query, best first, and looks at the name, the synonyms and the extra text. An item has to match as many words of the query as the best one does.
 * @example
 * const find = createFinder([{ id: "cart", name: "Cart", synonyms: ["basket"], extra: "Your cart is empty" }]);
 * find("shopping basket"); // ["cart"]
 */
export function createFinder(items: readonly Findable[]) {
  const index = items.map((item) => ({ id: item.id, fields: fieldsOf(item) }));

  return (query: string): readonly string[] => {
    const typed = wordsOf(query);
    const telling = typed.filter((word) => !fillers.has(word));
    const words = (telling.length > 0 ? telling : typed).map(stem);
    const found = index
      .map(({ id, fields }) => {
        const scores = words.map((word) => scoreWord(word, fields)).filter((score) => score > 0);
        return { id, matched: scores.length, score: scores.reduce((sum, score) => sum + score, 0) };
      })
      .filter(({ matched }) => matched > 0);
    const most = Math.max(...found.map(({ matched }) => matched));
    return found
      .filter(({ matched }) => matched === most)
      .toSorted((a, b) => b.score - a.score)
      .map(({ id }) => id);
  };
}
