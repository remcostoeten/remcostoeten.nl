'use client'

import { useDeferredValue, useRef, useState } from 'react'

import { EmptyState } from '@/core/components/packages/empty-state/empty-state'
import { SearchIllustration } from '@/core/components/packages/empty-state/illustrations'
import type { ToolCategory } from '@/types/semantics'

import {
    getToolCountsByCategory,
    searchTools,
    TOOL_CATEGORIES,
    TOOL_CATEGORY_LABELS,
    TOOLS
} from '../constants/tools'
import { useShortcutMap } from '../shared/use-shortcut-map'
import { ToolCard } from './tool-card'

type CategoryFilter = ToolCategory | 'all'

type FilterOption = {
    value: CategoryFilter
    label: string
    count: number
}

const counts = getToolCountsByCategory()

const filterOptions: readonly FilterOption[] = [
    { value: 'all', label: 'All', count: TOOLS.length },
    ...TOOL_CATEGORIES.map((category) => ({
        value: category,
        label: TOOL_CATEGORY_LABELS[category],
        count: counts[category]
    }))
]

export function ToolsHub() {
    const [query, setQuery] = useState('')
    const [category, setCategory] = useState<CategoryFilter>('all')
    const deferredQuery = useDeferredValue(query)
    const searchRef = useRef<HTMLInputElement>(null)

    useShortcutMap({
        focusSearch: { keys: '/', handler: () => searchRef.current?.focus() }
    })

    const matches = searchTools(deferredQuery)
    const tools =
        category === 'all' ? matches : matches.filter((tool) => tool.category === category)

    return (
        <div className='flex flex-col gap-5'>
            <div className='flex flex-col gap-3'>
                <label className='sr-only' htmlFor='tool-search'>
                    Search tools
                </label>
                <input
                    autoComplete='off'
                    className='h-9 w-full rounded-sm border border-(--color-border-subtle) bg-(--color-project-card-inner) px-3 text-sm text-foreground transition-colors outline-none placeholder:text-muted-foreground hover:border-foreground/20 focus-visible:border-foreground/45'
                    id='tool-search'
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder='Search tools, press / to focus'
                    ref={searchRef}
                    type='search'
                    value={query}
                />
                <div
                    aria-label='Filter tools by category'
                    className='flex flex-wrap gap-2'
                    role='group'
                >
                    {filterOptions.map((option) => (
                        <button
                            aria-pressed={category === option.value}
                            className='tag cursor-pointer font-normal text-muted-foreground outline-none focus-visible:border-foreground/40 aria-pressed:border-foreground/40 aria-pressed:text-foreground'
                            key={option.value}
                            onClick={() => setCategory(option.value)}
                            type='button'
                        >
                            {option.label}
                            <span className='font-mono text-[11px] text-muted-foreground'>
                                {option.count}
                            </span>
                        </button>
                    ))}
                </div>
                <p aria-live='polite' className='font-mono text-[11px] text-muted-foreground'>
                    {tools.length === TOOLS.length
                        ? `${TOOLS.length} tools`
                        : `${tools.length} of ${TOOLS.length} tools match`}
                </p>
            </div>
            {tools.length > 0 ? (
                <ul className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
                    {tools.map((tool) => (
                        <li key={tool.slug}>
                            <ToolCard tool={tool} />
                        </li>
                    ))}
                </ul>
            ) : (
                <EmptyState
                    animated
                    className='border border-dashed border-(--color-border-subtle)'
                    style={{ fontFamily: 'inherit' }}
                    headingLevel='h3'
                    illustration={<SearchIllustration loop />}
                    title='No tools match'
                    description={
                        query.trim()
                            ? `Nothing matches "${query.trim()}". Try another word or show every category.`
                            : 'There are no tools in this category yet.'
                    }
                    actions={[
                        {
                            id: 'clear',
                            label: 'Clear search',
                            variant: 'secondary',
                            onClick: () => {
                                setQuery('')
                                setCategory('all')
                            }
                        }
                    ]}
                />
            )}
        </div>
    )
}
