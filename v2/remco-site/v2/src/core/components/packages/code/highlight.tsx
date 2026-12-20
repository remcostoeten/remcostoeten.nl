import { cn } from '@/core/utils/cn'

import { commandTokens } from './command-tokens'

const tokenPattern =
    /(\/\/.*$|^# .*$)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)|((?<=<\/?)[A-Za-z][\w.]*)|(\b[a-zA-Z][\w-]*(?==[^=>]))|((?<!::)\b(?:import|from|export|default|function|return|const|let|if|else|await|async|new|type|as|use|fn|mut|pub|impl|struct|enum|extern|for|move|match|mod|crate|self)\b)|(\b(?:0x[\da-f]+|\d+(?:\.\d+)?|true|false|null|undefined)\b)|(\b[A-Za-z_]\w*(?=(?:<[^<>()]*>)?\())|(\b[A-Z]\w*\b)/gm

const tokenKinds = [
    'comment',
    'string',
    'tag',
    'attribute',
    'keyword',
    'number',
    'call',
    'type'
] as const

const tokenClasses: Record<(typeof tokenKinds)[number], string> = {
    comment: 'text-[hsl(var(--sh-comment))] italic',
    string: 'text-[hsl(var(--sh-string))]',
    tag: 'text-[hsl(var(--sh-tag))]',
    attribute: 'text-[hsl(var(--sh-function))]',
    keyword: 'text-[hsl(var(--sh-keyword))]',
    number: 'text-[hsl(var(--sh-number))]',
    call: 'text-[hsl(var(--sh-function))]',
    type: 'text-[hsl(var(--sh-tag))]'
}

function tokenClass(match: RegExpMatchArray) {
    const kind = tokenKinds[match.slice(1).findIndex((group) => group !== undefined)]
    return kind ? tokenClasses[kind] : undefined
}

function symbolName(line: string, match: RegExpMatchArray) {
    const owner = line.slice(0, match.index).match(/(\w+)::$/)?.[1]
    return owner ? `${owner}::${match[0]}` : match[0]
}

export function HighlightedLine({
    line,
    symbols
}: {
    line: string
    symbols?: Pick<ReadonlyMap<string, object>, 'has'>
}) {
    const nodes: React.ReactNode[] = []
    let cursor = 0

    for (const match of line.matchAll(tokenPattern)) {
        const index = match.index ?? 0
        if (index > cursor) nodes.push(line.slice(cursor, index))
        const symbol = symbolName(line, match)
        const isSymbol = symbols?.has(symbol)
        nodes.push(
            <span
                key={`${index}-${match[0]}`}
                className={cn(
                    tokenClass(match),
                    isSymbol &&
                        'rounded-[2px] transition-colors duration-100 ease-out data-active:bg-foreground/12'
                )}
                data-symbol={isSymbol ? symbol : undefined}
            >
                {match[0]}
            </span>
        )
        cursor = index + match[0].length
    }

    if (cursor < line.length) nodes.push(line.slice(cursor))
    return <>{nodes}</>
}

export function HighlightedCommand({ command }: { command: string }) {
    return commandTokens(command).map(({ text, kind }, index) => (
        <span className={kind && tokenClasses[kind]} key={`${index}-${text}`}>
            {text}
        </span>
    ))
}
