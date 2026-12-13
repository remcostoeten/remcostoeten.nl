import { createFinder } from "../wall/create-finder";
import { wallEntries } from "./entries";
import { searchTerms } from "./search-terms";

export const findStates = createFinder(
  wallEntries.map(({ id, name, defaults }) => ({
    id,
    name,
    synonyms: searchTerms[id] ?? [],
    extra: defaults.title,
  })),
);
