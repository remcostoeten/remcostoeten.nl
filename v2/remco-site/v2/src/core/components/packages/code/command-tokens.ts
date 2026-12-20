type CommandToken = {
    text: string
    kind?: 'keyword' | 'call' | 'string' | 'number'
}

const verbs = new Set(['add', 'create', 'dlx', 'exec', 'i', 'install', 'new', 'run'])

function wordKind(word: string, isProgram: boolean): CommandToken['kind'] {
    if (word.startsWith('-')) return 'number'
    if (isProgram) return 'keyword'
    if (word === '\\') return undefined
    return verbs.has(word) ? 'call' : 'string'
}

/**
 * @name commandTokens
 * @description Splits a one-line terminal command into its program, verb, flags and arguments. The spaces stay in the result as tokens without a kind.
 * @example
 * commandTokens('cargo add gpui-empty-states')
 */
export function commandTokens(command: string): CommandToken[] {
    return command
        .split(/(\s+)/)
        .map((text, index) =>
            text.trim() ? { text, kind: wordKind(text, index === 0) } : { text }
        )
        .filter(({ text }) => text !== '')
}
