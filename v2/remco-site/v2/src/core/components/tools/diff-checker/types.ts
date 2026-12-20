type DiffLineType = 'equal' | 'added' | 'removed'

export type DiffLine = {
    type: DiffLineType
    text: string
    aLine: number | null
    bLine: number | null
}

export type DiffSegment = {
    type: DiffLineType
    text: string
}

export type DiffGranularity = 'line' | 'word' | 'char'
