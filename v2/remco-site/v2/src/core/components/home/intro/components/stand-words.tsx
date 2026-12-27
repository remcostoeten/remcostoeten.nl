'use client'

import { useEffect, useRef, type ComponentProps } from 'react'

import { loadSeconds, restNotes, standNotes } from '../data/stand-words'
import { useLoadTimer } from '../hooks/use-load-timer'
import { useStandMode } from '../hooks/use-stand-mode'

function Word(props: ComponentProps<'button'>) {
    return (
        <button
            className='-mx-0.5 cursor-pointer rounded-sm px-1 text-foreground underline decoration-foreground/30 decoration-dashed decoration-1 underline-offset-4 transition-colors duration-150 outline-none select-none hover:bg-(--color-button-bg-hover) focus-visible:bg-(--color-button-bg-hover) focus-visible:decoration-foreground data-on:bg-(--color-border-subtle) data-on:decoration-transparent'
            type='button'
            {...props}
        />
    )
}

export function StandWords() {
    const ref = useRef<HTMLDivElement>(null)
    const { mode, wordProps } = useStandMode()
    const elapsed = useLoadTimer(mode === 'slow')
    const loading = mode === 'slow' && elapsed < loadSeconds

    useEffect(() => {
        const section = ref.current?.closest('section')
        if (!section || !mode) return
        section.dataset.mode = mode
        return () => {
            delete section.dataset.mode
        }
    }, [mode])

    return (
        <div ref={ref}>
            <p className='mt-3 text-sm leading-6 text-pretty text-muted-foreground'>
                <Word {...wordProps('ugly')}>Ugly</Word> sites bother me, and{' '}
                <Word {...wordProps('slow')}>slow</Word> ones do too.{' '}
                <Word {...wordProps('dim')}>Inaccessible</Word> is worse, because then some people
                can't use it at all.
            </p>
            <p
                aria-hidden={mode ? true : undefined}
                className='mt-1 min-h-4.5 font-jetbrains_mono text-[11px] leading-4.5 text-muted-foreground tabular-nums'
            >
                {mode ? (
                    loading ? (
                        `Loading… ${elapsed.toFixed(1)} s`
                    ) : (
                        standNotes[mode]
                    )
                ) : (
                    <>
                        <span className='[@media(hover:none)]:hidden'>{restNotes.pointer}</span>
                        <span className='hidden [@media(hover:none)]:inline'>
                            {restNotes.touch}
                        </span>
                    </>
                )}
            </p>
            <p aria-live='polite' className='sr-only'>
                {mode ? (loading ? 'Loading…' : standNotes[mode]) : ''}
            </p>
        </div>
    )
}
