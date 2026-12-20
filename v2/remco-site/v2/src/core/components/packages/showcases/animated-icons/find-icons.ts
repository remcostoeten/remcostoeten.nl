import { createFinder } from '../wall/create-finder'
import { iconEntries } from './entries'
import { searchTerms } from './search-terms'

export const iconFinder = createFinder(
    iconEntries.map(({ id, name, hugeicon }) => ({
        id,
        name,
        synonyms: searchTerms[id] ?? [],
        extra: hugeicon ?? ''
    }))
)
