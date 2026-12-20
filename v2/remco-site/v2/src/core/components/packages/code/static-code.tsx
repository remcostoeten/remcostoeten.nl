'use client'

import { symbolDocs } from '@/core/components/packages/showcases/empty-states/symbol-docs'
import { CodeHover } from '@/core/components/packages/showcases/wall/code-hover'
import { CopyButton } from '@/core/components/packages/showcases/wall/copy-button'

import { hangingIndent } from './hanging-indent'
import { HighlightedLine } from './highlight'

type Props = {
    name: string
    lang: 'rust' | 'toml' | 'shellscript'
    contents: string
}

const codeClass =
    'px-4 py-3.5 font-mono text-xs leading-5.5 text-[hsl(var(--sh-faint))] outline-none [font-variant-ligatures:none]'

function shellClass(word: string, isProgram: boolean) {
    if (word.startsWith('-')) return 'text-[hsl(var(--sh-number))]'
    return isProgram ? 'text-[hsl(var(--sh-keyword))]' : 'text-[hsl(var(--sh-function))]'
}

function ShellLine({ line }: { line: string }) {
    return line.split(/(\s+)/).map((word, index) => (
        <span className={shellClass(word, index === 0)} key={`${index}-${word}`}>
            {word}
        </span>
    ))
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
    if (lang === 'shellscript') return <ShellLine line={line} />
    if (lang === 'toml') return <TomlLine line={line} />
    return <HighlightedLine line={line} symbols={symbolDocs.gpui} />
}

export function StaticCode({ name, lang, contents }: Props) {
    const code = (
        <code>
            {contents.split('\n').map((line, index) => (
                <span
                    className='block min-h-5.5 [overflow-wrap:anywhere] whitespace-pre-wrap'
                    key={`${index}-${line}`}
                    style={hangingIndent(line)}
                >
                    <CodeLine lang={lang} line={line} />
                </span>
            ))}
        </code>
    )

    return (
        <figure className='pk-ink overflow-hidden rounded-[3px] border border-(--color-border-subtle) bg-(--color-project-card-inner)'>
            <figcaption className='flex items-center justify-between border-b border-(--color-border-subtle) px-4 py-2.5 font-mono text-[11px] text-muted-foreground'>
                {name}
                <CopyButton label={`Copy ${name}`} text={contents} />
            </figcaption>
            {lang === 'rust' ? (
                <CodeHover className={codeClass} docs={symbolDocs.gpui} label={name}>
                    {code}
                </CodeHover>
            ) : (
                <pre className={codeClass}>{code}</pre>
            )}
        </figure>
    )
}
