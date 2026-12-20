export type KeywordMode = 'remove' | 'keep'

export type LinkFilter = 'all' | 'links-only' | 'no-links'

export type SortMode = 'none' | 'az' | 'za' | 'shortest' | 'longest'

export type ExtractorOptions = {
    keyword: string
    keywordMode: KeywordMode
    caseSensitive: boolean
    useRegex: boolean
    linkFilter: LinkFilter
    explodeLinks: boolean
    dedupe: boolean
    trimEmpty: boolean
    sort: SortMode
}

export type Line = {
    key: string
    text: string
    url: string | null
}

export type ExtractorResult = {
    lines: Line[]
    inputLines: number
    linkCount: number
    error: string | null
}

export type PersistedState = {
    version: 1
    input: string
    options: ExtractorOptions
    openBatchSize: number
}
