'use client'

import { useEffect, useId, useRef, useState } from 'react'

import { cn } from '@/core/utils/cn'

import { isTyping } from './is-typing'
import { KeyCap } from './key-cap'

type Props = {
    label: string
    query: string
    count: string
    suggest: (query: string) => readonly string[]
    onChange: (query: string) => void
    onSubmit: () => void
}

const narrowLimit = 2

export function WallSearch({ label, query, count, suggest, onChange, onSubmit }: Props) {
    const ref = useRef<HTMLInputElement>(null)
    const listId = useId()
    const [picking, setPicking] = useState<{ index: number; chosen: boolean } | null>(null)
    const suggestions = picking ? suggest(query) : []
    const current = picking ? suggestions[picking.index] : undefined
    const typed = query.trimStart()

    function type(next: string) {
        setPicking(next ? { index: 0, chosen: false } : null)
        onChange(next)
    }

    function accept(suggestion: string) {
        setPicking(null)
        onChange(typed + suggestion.slice(typed.length))
    }

    function pick(step: number) {
        if (!picking) return
        const size = matchMedia('(width < 40rem)').matches
            ? Math.min(narrowLimit, suggestions.length)
            : suggestions.length
        const index = (picking.index + step + size) % size
        setPicking({ index, chosen: true })
    }

    function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
        if (event.nativeEvent.isComposing) return
        const input = event.currentTarget
        const plain = !event.shiftKey && !event.metaKey && !event.ctrlKey && !event.altKey
        const atEnd = input.selectionStart === query.length && input.selectionEnd === query.length
        if (event.key === 'Escape') {
            event.preventDefault()
            event.stopPropagation()
            if (query) type('')
            else input.blur()
            return
        }
        if (current && plain) {
            const accepts =
                (event.key === 'Tab' && picking?.chosen) ||
                (event.key === 'ArrowRight' && atEnd) ||
                (event.key === 'Enter' && picking?.chosen)
            if (accepts || event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault()
                if (accepts) accept(current)
                else pick(event.key === 'ArrowDown' ? 1 : -1)
                return
            }
        }
        if (event.key === 'Enter') onSubmit()
    }

    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return
            if (isTyping(event.target)) return
            event.preventDefault()
            ref.current?.focus()
        }
        addEventListener('keydown', onKeyDown)
        return () => removeEventListener('keydown', onKeyDown)
    }, [])

    return (
        <search className='group/search relative flex h-11 items-center gap-3 border-b border-(--color-border-subtle) px-6 text-muted-foreground transition-colors duration-150 ease-out focus-within:bg-foreground/5 focus-within:text-foreground hover:bg-foreground/3 focus-within:hover:bg-foreground/5'>
            <svg
                aria-hidden='true'
                className='size-3.5 shrink-0'
                fill='none'
                stroke='currentColor'
                strokeLinecap='round'
                strokeWidth='1.5'
                viewBox='0 0 16 16'
            >
                <circle cx='7' cy='7' r='4.5' />
                <path d='m10.5 10.5 3.5 3.5' />
            </svg>
            <div className='relative h-full min-w-0 flex-1 text-[13px] pointer-coarse:text-base'>
                <input
                    aria-activedescendant={
                        current && picking?.chosen ? `${listId}-${picking.index}` : undefined
                    }
                    aria-autocomplete='both'
                    aria-controls={listId}
                    aria-expanded={suggestions.length > 0}
                    aria-label={label}
                    autoCapitalize='none'
                    autoComplete='off'
                    className='size-full appearance-none bg-transparent text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden'
                    enterKeyHint='search'
                    onBlur={() => setPicking(null)}
                    onChange={(event) => type(event.target.value)}
                    onKeyDown={onKeyDown}
                    placeholder={label}
                    ref={ref}
                    role='combobox'
                    spellCheck={false}
                    type='search'
                    value={query}
                />
                {current ? (
                    <span
                        aria-hidden='true'
                        className='pointer-events-none absolute inset-0 flex items-center overflow-hidden whitespace-pre'
                        data-completion=''
                    >
                        <span className='invisible'>{query}</span>
                        <span className='opacity-70'>{current.slice(typed.length)}</span>
                    </span>
                ) : null}
            </div>
            <div
                aria-label='Suggestions'
                className={cn(
                    '-mx-1 flex shrink-0 items-center',
                    suggestions.length === 0 && 'hidden'
                )}
                id={listId}
                role='listbox'
            >
                {suggestions.map((suggestion, index) => (
                    <button
                        aria-selected={index === picking?.index}
                        className={cn(
                            'h-7 cursor-pointer rounded-sm px-2 text-xs whitespace-nowrap text-muted-foreground transition-colors duration-150 ease-out hover:text-foreground aria-selected:bg-foreground/8 aria-selected:text-foreground pointer-coarse:h-9',
                            index >= narrowLimit && 'max-sm:hidden'
                        )}
                        id={`${listId}-${index}`}
                        key={suggestion}
                        onClick={() => accept(suggestion)}
                        onPointerDown={(event) => event.preventDefault()}
                        role='option'
                        tabIndex={-1}
                        type='button'
                    >
                        {suggestion}
                    </button>
                ))}
            </div>
            <span
                className={cn(
                    'font-mono text-[11px] text-muted-foreground',
                    suggestions.length > 0 && 'max-sm:sr-only'
                )}
                role='status'
            >
                {count}
            </span>
            {query ? (
                <button
                    className='-mr-2 h-7 cursor-pointer rounded-sm px-2 font-mono text-[11px] text-muted-foreground transition-colors duration-150 ease-out outline-none hover:text-foreground focus-visible:bg-foreground/8 focus-visible:text-foreground pointer-coarse:h-9'
                    onClick={() => {
                        type('')
                        ref.current?.focus()
                    }}
                    type='button'
                >
                    Clear
                </button>
            ) : (
                <span aria-hidden='true' className='group-focus-within/search:invisible'>
                    <KeyCap>/</KeyCap>
                </span>
            )}
        </search>
    )
}
