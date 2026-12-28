'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'

import type { IconType } from 'react-icons'
import {
    SiCss,
    SiGnubash,
    SiGo,
    SiHtml5,
    SiJavascript,
    SiMdx,
    SiPython,
    SiRust,
    SiTypescript
} from 'react-icons/si'

import { cn } from '@/core/utils/cn'
import { easeOutQuint } from '@/core/utils/easing'

type Props = {
    languages: readonly string[]
}

type Mark = {
    icon: IconType
    color: string
}

const marks: Record<string, Mark> = {
    TypeScript: { icon: SiTypescript, color: '#3178c6' },
    JavaScript: { icon: SiJavascript, color: '#e8d44d' },
    Rust: { icon: SiRust, color: '#dea584' },
    MDX: { icon: SiMdx, color: '#f9ac00' },
    Shell: { icon: SiGnubash, color: '#4eaa25' },
    Go: { icon: SiGo, color: '#00add8' },
    Python: { icon: SiPython, color: '#3776ab' },
    CSS: { icon: SiCss, color: '#663399' },
    HTML: { icon: SiHtml5, color: '#e34f26' }
}

const OPEN_DELAY = 400
const WARM_WINDOW = 300

let closedAt = 0

/**
 * @name LanguageStack
 * @description Shows a project's languages as overlapping squares with the language's logo. The squares wrap onto a second row when the space runs out. Hovering the row colours each logo; hovering a square shows its name in a tooltip, after a short delay for the first one and instantly while moving between squares. A language without a logo gets its first two letters.
 * @example <LanguageStack languages={['Rust', 'TypeScript']} />
 */
export function LanguageStack({ languages }: Props) {
    const [open, setOpen] = useState<string | null>(null)
    const [instant, setInstant] = useState(false)
    const timer = useRef(0)

    useEffect(() => () => clearTimeout(timer.current), [])

    function show(language: string, pointer: string) {
        if (pointer !== 'mouse') return
        clearTimeout(timer.current)
        if (open || performance.now() - closedAt < WARM_WINDOW) {
            setInstant(true)
            setOpen(language)
            return
        }
        setInstant(false)
        timer.current = window.setTimeout(() => setOpen(language), OPEN_DELAY)
    }

    function hide() {
        clearTimeout(timer.current)
        if (open) closedAt = performance.now()
        setInstant(false)
        setOpen(null)
    }

    return (
        <ul
            className='group/langs flex w-fit flex-wrap items-center gap-y-1.5 py-0.5 pl-1.5'
            onPointerLeave={hide}
        >
            {languages.map((language, index) => {
                const mark = marks[language]
                const Icon = mark?.icon
                const isOpen = open === language
                return (
                    <li
                        className='relative -ml-1.5'
                        key={language}
                        onPointerEnter={(event) => show(language, event.pointerType)}
                        style={
                            {
                                '--mark': mark?.color ?? 'var(--foreground)',
                                zIndex: isOpen ? languages.length + 1 : languages.length - index
                            } as CSSProperties
                        }
                    >
                        <span
                            aria-label={language}
                            className='flex size-[22px] items-center justify-center rounded-[5px] border border-(--color-border-subtle) bg-(--color-tag-bg) text-foreground/70 shadow-[0_0_0_2px_var(--color-page-bg)] transition-colors duration-200 outline-none group-hover/langs:text-(--mark) focus-visible:border-(--mark) focus-visible:text-(--mark)'
                            onBlur={hide}
                            onFocus={() => {
                                setInstant(true)
                                setOpen(language)
                            }}
                            onKeyDown={(event) => {
                                if (event.key === 'Escape') hide()
                            }}
                            role='img'
                            tabIndex={0}
                        >
                            {Icon ? (
                                <Icon aria-hidden='true' className='size-3' />
                            ) : (
                                <span
                                    aria-hidden='true'
                                    className='font-mono text-[9px] leading-none font-medium'
                                >
                                    {language.slice(0, 2)}
                                </span>
                            )}
                        </span>
                        <span
                            aria-hidden='true'
                            className={cn(
                                'pointer-events-none absolute bottom-full left-1/2 mb-2 origin-bottom -translate-x-1/2 rounded-[4px] bg-foreground px-1.5 py-[3px] font-mono text-[10.5px] leading-none whitespace-nowrap text-(--color-page-bg) motion-reduce:scale-100',
                                isOpen ? 'scale-100 opacity-100' : 'scale-[0.97] opacity-0'
                            )}
                            style={{
                                transition: `opacity 125ms ${easeOutQuint}, scale 125ms ${easeOutQuint}`,
                                transitionDuration: instant ? '0ms' : undefined
                            }}
                        >
                            {language}
                        </span>
                    </li>
                )
            })}
        </ul>
    )
}
