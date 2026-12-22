'use client'

import { memo, useEffect, useRef, type CSSProperties } from 'react'

import { hangingIndent } from '@/core/components/packages/code/hanging-indent'
import { HighlightedLine } from '@/core/components/packages/code/highlight'
import { useCopy } from '@/core/components/packages/hooks/use-copy'
import { cn } from '@/core/utils/cn'

import { CodeHover } from './code-hover'
import { CopyLabel } from './copy-label'
import { CopyMark } from './copy-mark'
import type { SymbolDoc } from './hover-card'
import { isTyping } from './is-typing'
import { KeyCap } from './key-cap'
import { useClippedHeight } from './use-clipped-height'

type Props = {
    code: string
    prompt: string
    docs: ReadonlyMap<string, SymbolDoc>
    language?: string
    switched?: boolean
    className?: string
}

type CopyActionProps = {
    idle: 'Copy code' | 'Copy prompt'
    shortcut: string
    status: 'Copied' | 'Copy failed' | null
    className: string
    onCopy: () => void
}

const headerHeight = 40

function CopyAction({ idle, shortcut, status, className, onCopy }: CopyActionProps) {
    return (
        <button
            className={cn(
                'flex min-w-0 items-center justify-between px-5 transition-colors duration-150 ease-out outline-none focus-visible:bg-foreground/5 focus-visible:text-foreground',
                status ? 'text-foreground' : 'text-muted-foreground',
                className
            )}
            data-copy={idle === 'Copy code' ? 'code' : 'prompt'}
            onClick={(event) => {
                event.stopPropagation()
                onCopy()
            }}
            type='button'
        >
            <span className='flex items-center gap-2.5'>
                <CopyMark done={status === 'Copied'} />
                <CopyLabel idle={idle} status={status} />
            </span>
            <KeyCap lit={status === 'Copied'}>{shortcut}</KeyCap>
        </button>
    )
}

function CodeLine({ line, docs }: { line: string; docs: ReadonlyMap<string, SymbolDoc> }) {
    const bareProp = line.match(/^\s+([a-z]\w*)$/)?.[1]
    if (!bareProp) return <HighlightedLine line={line} symbols={docs} />
    return (
        <>
            {line.slice(0, -bareProp.length)}
            <span
                className='rounded-[2px] text-[hsl(var(--sh-function))] transition-colors duration-100 ease-out data-active:bg-foreground/12'
                data-symbol={docs.has(bareProp) ? bareProp : undefined}
            >
                {bareProp}
            </span>
        </>
    )
}

const CodeLines = memo(function CodeLines({
    code,
    docs
}: {
    code: string
    docs: ReadonlyMap<string, SymbolDoc>
}) {
    return (
        <code>
            {code.split('\n').map((line, index) => (
                <span
                    className='block min-h-5.5 text-balance [overflow-wrap:anywhere] whitespace-pre-wrap'
                    key={`${index}-${line}`}
                    style={hangingIndent(line)}
                >
                    <CodeLine docs={docs} line={line} />
                </span>
            ))}
        </code>
    )
})

function hasFocusInside(pane: HTMLElement | null, target: EventTarget | null) {
    const panel = pane?.closest('[data-wall-row]') ?? pane
    return target instanceof Node && panel?.contains(target) === true
}

export function CodePane({ code, prompt, docs, language, switched = false, className }: Props) {
    const ref = useRef<HTMLDivElement>(null)
    const { status, copy } = useCopy(code)
    const { status: promptStatus, copy: copyPrompt } = useCopy(prompt)
    const lineCount = code.split('\n').length
    const { frameRef, contentRef, clipped, cut, height, shown, expanded, toggle } =
        useClippedHeight()
    const canToggle = cut || (clipped && expanded)

    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return
            if (isTyping(event.target) || !hasFocusInside(ref.current, event.target)) return
            if (event.key.toLowerCase() === 'c') void copy()
            if (event.key.toLowerCase() === 'p') void copyPrompt()
        }
        addEventListener('keydown', onKeyDown)
        return () => removeEventListener('keydown', onKeyDown)
    }, [copy, copyPrompt])

    useEffect(() => {
        if (!canToggle) return
        function onKeyDown(event: KeyboardEvent) {
            if (event.metaKey || event.ctrlKey || event.altKey || event.repeat) return
            if (isTyping(event.target) || !hasFocusInside(ref.current, event.target)) return
            if (event.key.toLowerCase() === 'v') toggleCode()
        }
        addEventListener('keydown', onKeyDown)
        return () => removeEventListener('keydown', onKeyDown)
    }, [canToggle, expanded])

    function toggleCode() {
        const pane = ref.current
        if (expanded && pane && pane.getBoundingClientRect().top < headerHeight)
            pane.scrollIntoView()
        toggle()
    }

    function copyUnlessSelecting() {
        if (getSelection()?.isCollapsed ?? true) void copy()
    }

    return (
        <div
            className={cn(
                'pk-copy group relative flex min-w-0 scroll-mt-10 flex-col border-(--color-border-subtle) bg-(--color-project-card-inner)',
                className
            )}
            data-copied={status === 'Copied' || promptStatus === 'Copied' ? '' : undefined}
            onClick={copyUnlessSelecting}
            ref={ref}
        >
            <div
                className='group/frame shrink-0 grow'
                data-cut={cut ? '' : undefined}
                ref={frameRef}
                style={{ height, '--frame-height': `${shown}px` } as CSSProperties}
            >
                <div
                    className='group-data-cut/frame:[mask-image:linear-gradient(to_bottom,#000_calc(100%-9rem),transparent_calc(100%-2.5rem))] group-data-cut/frame:[mask-size:100%_var(--frame-height)] group-data-cut/frame:[mask-repeat:no-repeat] group-data-cut/frame:[clip-path:inset(0_0_calc(100%-var(--frame-height))_0)]'
                    ref={contentRef}
                >
                    <CodeHover
                        key={language}
                        className={cn(
                            'flex-1 pt-4 pr-4 pb-5 pl-5 font-mono text-[11.5px] leading-5.5 text-[hsl(var(--sh-faint))] transition-[opacity,background-color] duration-200 ease-out outline-none [font-variant-ligatures:none] focus-visible:bg-foreground/4',
                            switched && 'starting:opacity-0'
                        )}
                        docs={docs}
                    >
                        <CodeLines code={code} docs={docs} />
                    </CodeHover>
                </div>
            </div>
            {canToggle ? (
                <button
                    aria-expanded={expanded}
                    className={cn(
                        'relative flex h-11 w-full shrink-0 cursor-pointer items-center justify-between px-5 font-mono text-[11px] text-muted-foreground transition-colors duration-150 ease-out outline-none hover:text-foreground focus-visible:text-foreground',
                        cut && '-mt-11'
                    )}
                    onClick={(event) => {
                        event.stopPropagation()
                        toggleCode()
                    }}
                    type='button'
                >
                    {expanded ? 'Show less' : `View all ${lineCount} lines`}
                    <KeyCap>V</KeyCap>
                </button>
            ) : null}
            <div className='grid h-11 shrink-0 grid-cols-2 border-t border-(--color-border-subtle) font-mono text-[11px]'>
                <CopyAction
                    className='group-hover:not-has-[+:hover]:bg-foreground/3 group-hover:not-has-[+:hover]:text-foreground'
                    idle='Copy code'
                    onCopy={() => void copy()}
                    shortcut='C'
                    status={status}
                />
                <CopyAction
                    className='border-l border-(--color-border-subtle) hover:bg-foreground/3 hover:text-foreground'
                    idle='Copy prompt'
                    onCopy={() => void copyPrompt()}
                    shortcut='P'
                    status={promptStatus}
                />
            </div>
        </div>
    )
}
