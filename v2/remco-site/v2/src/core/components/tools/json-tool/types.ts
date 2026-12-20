export type JsonValue =
    | null
    | boolean
    | number
    | string
    | JsonValue[]
    | { [key: string]: JsonValue }

export type OutputMode = 'formatted' | 'minified' | 'typescript' | 'yaml' | 'csv'

export type Indent = '2' | '4' | 'tab'

export type ParseResult =
    | { ok: true; value: JsonValue }
    | { ok: false; error: string; line: number | null; column: number | null }

export type Conversion = { ok: true; text: string } | { ok: false; error: string }

export type JsonStats = {
    bytes: number
    nodes: number
    depth: number
    arrays: number
    objects: number
}

export type JsonToolOptions = {
    mode: OutputMode
    indent: Indent
    sortKeys: boolean
    typeName: string
}

export type PersistedState = {
    version: 1
    input: string
    options: JsonToolOptions
}
