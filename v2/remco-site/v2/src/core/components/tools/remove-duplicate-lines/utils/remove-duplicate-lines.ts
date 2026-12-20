export type KeepOccurrence = 'first' | 'last'

export type DedupeOptions = {
    ignoreCase: boolean
    trimWhitespace: boolean
    removeEmpty: boolean
    keep: KeepOccurrence
}

type SplitText = {
    lines: string[]
    trailingNewline: boolean
}

type DedupeResult = {
    lines: string[]
    duplicatesRemoved: number
    emptyRemoved: number
}

/**
 * @name splitLines
 * @description Splits text into lines on LF or CRLF and treats one final line break as a terminator instead of an extra empty line.
 * @example splitLines("b\na\n") // { lines: ["b", "a"], trailingNewline: true }
 */
export function splitLines(text: string): SplitText {
    if (text === '') return { lines: [], trailingNewline: false }
    const lines = text.split(/\r?\n/)
    const trailingNewline = lines.length > 1 && lines[lines.length - 1] === ''
    if (trailingNewline) lines.pop()
    return { lines, trailingNewline }
}

/**
 * @name joinLines
 * @description Joins lines with LF and restores the final line break when the input had one.
 * @example joinLines(["a", "b"], true) // "a\nb\n"
 */
export function joinLines(lines: readonly string[], trailingNewline: boolean): string {
    if (lines.length === 0) return ''
    const joined = lines.join('\n')
    return trailingNewline ? `${joined}\n` : joined
}

/**
 * @name isEmptyLine
 * @description Reports whether a line is empty or contains only whitespace.
 * @example isEmptyLine("   ") // true
 */
export function isEmptyLine(line: string): boolean {
    return line.trim() === ''
}

function comparisonKey(line: string, ignoreCase: boolean, trimWhitespace: boolean): string {
    const trimmed = trimWhitespace ? line.trim() : line
    return ignoreCase ? trimmed.toLowerCase() : trimmed
}

/**
 * @name dedupeLines
 * @description Removes duplicate lines, keeping the first or last occurrence in its original position. Lines are compared after the optional case folding and trimming, but kept unchanged.
 * @example dedupeLines(["a", "A", "b"], { ignoreCase: true, trimWhitespace: false, removeEmpty: false, keep: "first" }).lines // ["a", "b"]
 */
export function dedupeLines(lines: readonly string[], options: DedupeOptions): DedupeResult {
    const candidates = options.removeEmpty ? lines.filter((line) => !isEmptyLine(line)) : lines
    const emptyRemoved = lines.length - candidates.length
    const keys = candidates.map((line) =>
        comparisonKey(line, options.ignoreCase, options.trimWhitespace)
    )
    const keptIndex = new Map<string, number>()

    keys.forEach((key, index) => {
        if (options.keep === 'last' || !keptIndex.has(key)) keptIndex.set(key, index)
    })

    const kept = candidates.filter((_, index) => keptIndex.get(keys[index]) === index)
    return {
        lines: kept,
        duplicatesRemoved: candidates.length - kept.length,
        emptyRemoved
    }
}

/**
 * @name removeDuplicateLines
 * @description Removes duplicate lines from a block of text and reports how many duplicates and empty lines were dropped.
 * @example removeDuplicateLines("a\nb\na", { ignoreCase: false, trimWhitespace: false, removeEmpty: false, keep: "first" }).output // "a\nb"
 */
export function removeDuplicateLines(
    text: string,
    options: DedupeOptions
): DedupeResult & { output: string } {
    const { lines, trailingNewline } = splitLines(text)
    const result = dedupeLines(lines, options)
    return { ...result, output: joinLines(result.lines, trailingNewline) }
}
