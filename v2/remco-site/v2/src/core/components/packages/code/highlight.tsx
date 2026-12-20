import { cn } from '@/core/utils/cn'

const tokenPattern =
    /(\/\/.*$)|('(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`)|((?<=<\/?)[A-Za-z][\w.]*)|(\b[a-zA-Z][\w-]*(?==[^=>]))|((?<!::)\b(?:import|from|export|default|function|return|const|let|if|else|await|async|new|type|as|use|fn|mut|pub|impl|struct|enum|extern|for|move|match|mod|crate|self)\b)|(\b(?:0x[\da-f]+|\d+(?:\.\d+)?|true|false|null|undefined)\b)|(\b[A-Za-z_]\w*(?=(?:<[^<>()]*>)?\())|(\b[A-Z]\w*\b)/gm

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

function commandTokenClass(token: string, index: number) {
    if (index === 0) return 'text-[hsl(var(--sh-keyword))]'
    if (/^https?:\/\//.test(token)) return 'text-[hsl(var(--sh-string))]'
    if (token.startsWith('-')) return 'text-[hsl(var(--sh-number))]'
    if (index === 1) return 'text-[hsl(var(--sh-function))]'
    return undefined
}

export function HighlightedCommand({ command }: { command: string }) {
    return (
        <>
            {command.split(' ').map((token, index) => (
                <span key={`${index}-${token}`} className={commandTokenClass(token, index)}>
                    {index > 0 && ' '}
                    {token}
                </span>
            ))}
        </>
    )
}

export function PackageCode({
    code,
    fileName,
    className
}: {
    code: string
    fileName: string
    className?: string
}) {
    return (
        <div
            className={cn(
                'overflow-hidden rounded-[3px] border border-[hsl(var(--sh-border))] bg-[hsl(var(--sh-background))]',
                className
            )}
        >
            <div className='flex items-center justify-between border-b border-[hsl(var(--sh-border))] px-4 py-2.5'>
                <span className='font-mono text-[11px] text-muted-foreground'>{fileName}</span>
                <span className='font-mono text-[10px] tracking-wider text-muted-foreground uppercase'>
                    {fileName.split('.').pop()}
                </span>
            </div>
            <pre className='max-w-full min-w-0 overflow-x-hidden p-4 font-mono text-xs leading-6 [overflow-wrap:anywhere] break-words whitespace-pre-wrap text-[hsl(var(--sh-text))]'>
                <code>
                    {code.split('\n').map((line, index) => (
                        <span
                            key={`${line}-${index}`}
                            className='block min-w-0 [overflow-wrap:anywhere] break-words whitespace-pre-wrap'
                        >
                            <span className='mr-4 inline-block w-4 text-right text-[hsl(var(--sh-comment))] select-none'>
                                {index + 1}
                            </span>
                            <HighlightedLine line={line} />
                        </span>
                    ))}
                </code>
            </pre>
        </div>
    )
}
