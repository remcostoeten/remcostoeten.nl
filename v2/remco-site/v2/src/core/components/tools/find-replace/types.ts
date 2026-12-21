export type FindOptions = {
    caseSensitive: boolean
    wholeWord: boolean
    regex: boolean
    multiline: boolean
    preserveCase: boolean
    trimWhitespace: boolean
    extract: boolean
}

export type Snapshot = {
    id: string
    label: string
    createdAt: number
    pinned: boolean
    input: string
    output: string
    search: string
    replace: string
    options: FindOptions
    replacementCount: number
}

export type Workspace = {
    id: string
    name: string
    pinned: boolean
    createdAt: number
    updatedAt: number
    input: string
    output: string
    search: string
    replace: string
    options: FindOptions
    snapshots: Snapshot[]
}

export type PersistedState = {
    version: number
    activeWorkspaceId: string
    workspaces: Workspace[]
}

export type Match = {
    start: number
    end: number
}

export type SearchResult =
    | { ok: true; matches: Match[]; truncated: boolean }
    | { ok: false; error: string }

export type ReplaceSuccess = { ok: true; text: string; count: number }

export type ReplaceResult = ReplaceSuccess | { ok: false; error: string }

export type ReplaceMode =
    | 'all'
    | 'first'
    | 'last'
    | { nth: number }
    | { after: number }
    | { fromLast: number }
    | { allExcept: string }

export type LiveComputation = {
    search: SearchResult
    preview: ReplaceSuccess | null
}

export type SearchJob =
    | { kind: 'live'; text: string; search: string; replace: string; options: FindOptions }
    | {
          kind: 'replace'
          text: string
          search: string
          replace: string
          options: FindOptions
          mode: ReplaceMode
      }

export type SearchResponse =
    | { kind: 'live'; live: LiveComputation }
    | { kind: 'replace'; result: ReplaceResult }

export type SearchRequest = { id: number; job: SearchJob }

export type SearchReply = { id: number; response: SearchResponse }
