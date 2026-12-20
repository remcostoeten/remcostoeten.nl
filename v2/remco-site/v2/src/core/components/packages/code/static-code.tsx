'use client'

import { symbolDocs } from '@/core/components/packages/showcases/empty-states/symbol-docs'
import { CodeHover } from '@/core/components/packages/showcases/wall/code-hover'

import { CodeFrame, codeClass } from './code-frame'
import { CodeLines } from './code-lines'
import { HighlightedCommand, HighlightedLine } from './highlight'

type Props = {
    name: string
    lang: 'rust' | 'toml' | 'shellscript'
    contents: string
}

function TomlLine({ line }: { line: string }) {
    return line.split(/("[^"]*"|^\[.*\]$|[\w-]+(?= = ))/).map((part, index) => {
        if (index % 2 === 0) return part
        if (part.startsWith('"'))
            return (
                <span className='text-[hsl(var(--sh-string))]' key={`${index}-${part}`}>
                    {part}
                </span>
            )
        return (
            <span
                className={
                    part.startsWith('[')
                        ? 'text-[hsl(var(--sh-tag))]'
                        : 'text-[hsl(var(--sh-function))]'
                }
                key={`${index}-${part}`}
            >
                {part}
            </span>
        )
    })
}

function CodeLine({ line, lang }: { line: string; lang: Props['lang'] }) {
    if (lang === 'shellscript') return <HighlightedCommand command={line} />
    if (lang === 'toml') return <TomlLine line={line} />
    return <HighlightedLine line={line} symbols={symbolDocs.gpui} />
}

export function StaticCode({ name, lang, contents }: Props) {
    const code = (
        <CodeLines code={contents} renderLine={(line) => <CodeLine lang={lang} line={line} />} />
    )

    return (
        <CodeFrame text={contents} title={name}>
            {lang === 'rust' ? (
                <CodeHover className={codeClass} docs={symbolDocs.gpui} label={name}>
                    {code}
                </CodeHover>
            ) : (
                <pre className={codeClass}>{code}</pre>
            )}
        </CodeFrame>
    )
}
