'use client'

import dynamic from 'next/dynamic'
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { cn } from '@/core/utils/cn'

import { FavoriteButton } from './favorite-button'
import type { FavoriteEvent } from './favorite-toast'
import { playFilter, snapshotFilter, type FilterSnapshot } from './filter-motion'
import { InstallCommand } from './install-command'
import { isTyping } from './is-typing'
import { MoreBelow, type WallDocs } from './more-below'
import { playWall, snapshotWall, type WallSnapshot } from './row-motion'
import { setupPrompt, type Collection } from './setup'
import { SetupButton } from './setup-button'
import { useWarmTile } from './use-warm-tile'
import {
    denseLayout,
    initialTileCount,
    openParam,
    previewSide,
    roomyLayout,
    useWallOrder,
    WallOrderScript,
    type WallEntry
} from './wall-order'
import { WallRow, type RowState } from './wall-row'
import { WallSearch } from './wall-search'
import { WallSteps } from './wall-steps'
import { WallTile } from './wall-tile'

const FavoriteError = dynamic(() =>
    import('./favorite-error').then((module) => module.FavoriteError)
)
const FavoriteToast = dynamic(() =>
    import('./favorite-toast').then((module) => module.FavoriteToast)
)

export type WallDetailProps<Entry extends WallEntry> = {
    entry: Entry
    install: string
    side: 'left' | 'right'
    still: boolean
    editing: boolean
    onEditingChange: (editing: boolean) => void
    onClose: () => void
    favorite: React.ReactNode
}

export type WallFinder = {
    label: string
    find: (query: string) => readonly string[]
    suggest: (query: string) => readonly string[]
    noMatches: (query: string, clear: () => void) => React.ReactNode
}

export type WallFavorites = {
    ids: readonly string[]
    notes: Readonly<Record<string, string>>
    failures: number
    count: (id: string) => number
    toggle: (id: string) => void
    note: (id: string, message: string) => void
}

type Props<Entry extends WallEntry> = {
    entries: readonly Entry[]
    featuredId: string
    install: { collection: Collection; command: string; explanation: string }
    docs: WallDocs
    hoverPlays?: boolean
    dense?: boolean
    header: (search: string) => React.ReactNode
    illustration: (entry: Entry) => React.ReactNode
    canWarm?: (entry: Entry) => boolean
    finder?: WallFinder
    favorites?: WallFavorites
    Detail: React.ComponentType<WallDetailProps<Entry>>
}

function writeParam(id: string | null) {
    const url = new URL(location.href)
    if (id) url.searchParams.set(openParam, id)
    else url.searchParams.delete(openParam)
    history.replaceState(null, '', url)
}

/**
 * @name Wall
 * @description Template of a component showcase: a header, the install command and a wall of tiles. A click opens a tile in place with its preview, props and code.
 * @example
 * <Wall Detail={IconDetail} docs={docs} entries={iconEntries} featuredId="search" header={header} illustration={drawIcon} install={install} />
 */
export function Wall<Entry extends WallEntry>({
    entries: source,
    featuredId,
    install,
    docs,
    hoverPlays = false,
    dense = false,
    header,
    illustration,
    canWarm,
    finder,
    favorites,
    Detail
}: Props<Entry>) {
    const layout = dense ? denseLayout : roomyLayout
    const { tileLimit } = layout
    const initialCount = initialTileCount(layout)
    const gridRef = useRef<HTMLDivElement>(null)
    const snapshotRef = useRef<WallSnapshot | null>(null)
    const filterRef = useRef<FilterSnapshot | null>(null)
    const refocusRef = useRef<string | null>(null)
    const [touched, setTouched] = useState(false)
    const [editing, setEditing] = useState(false)
    const { warmId, warm, cancel, cool } = useWarmTile()
    const [query, setQuery] = useState('')
    const [announcement, setAnnouncement] = useState('')
    const [lastFavorite, setLastFavorite] = useState<FavoriteEvent | null>(null)
    const {
        entries,
        tiles,
        opened,
        closing,
        ready,
        expanded,
        columns,
        move,
        search: showMatches,
        toggleAll,
        forget
    } = useWallOrder(source, featuredId, layout)
    const searching = query.trim() !== ''
    const moreRef = useRef<HTMLButtonElement>(null)
    const openId = opened?.id ?? null
    const search = openId && openId !== featuredId ? `?${openParam}=${openId}` : ''

    function rowState(id: string): RowState | null {
        if (openId === id) return 'open'
        if (closing.some((panel) => panel.id === id)) return 'closed'
        return warmId === id ? 'warm' : null
    }

    function open(id: string | null) {
        const next = move(id)
        const below = (next.opened ?? next.closing.at(-1))?.below
        const grid = gridRef.current
        const tile = below ? document.getElementById(below) : null
        if (grid) snapshotRef.current = snapshotWall(grid, tile?.offsetParent ? tile : grid)
        if (grid?.contains(document.activeElement))
            refocusRef.current = id ? `[data-wall-row="${id}"] [data-close]` : `#${openId} > button`
        writeParam(id)
        setAnnouncement('')
        setTouched(true)
    }

    function changeQuery(next: string) {
        const stillSearching = next.trim() !== ''
        if (searching && stillSearching && openId) writeParam(null)
        if (gridRef.current) filterRef.current = snapshotFilter(gridRef.current)
        if (finder && (searching || stillSearching))
            showMatches(stillSearching ? finder.find(next) : null)
        setQuery(next)
        setAnnouncement('')
    }

    function showAll() {
        if (flushSync(toggleAll)) writeParam(null)
        if (expanded) moreRef.current?.scrollIntoView({ behavior: 'instant', block: 'center' })
        else
            document
                .querySelector<HTMLElement>(`#${tiles[tileLimit]} > button`)
                ?.focus({ preventScroll: true })
    }

    function favoriteButton(entry: Entry, placement: 'tile' | 'dense' | 'detail') {
        if (!favorites) return null
        const active = favorites.ids.includes(entry.id)
        return (
            <FavoriteButton
                active={active}
                count={favorites.count(entry.id)}
                name={entry.name}
                onToggle={() => {
                    if (!active)
                        setLastFavorite({ id: entry.id, name: entry.name, key: Date.now() })
                    favorites.toggle(entry.id)
                }}
                placement={placement}
            />
        )
    }

    useLayoutEffect(() => {
        const snapshot = snapshotRef.current
        const refocus = refocusRef.current
        snapshotRef.current = null
        refocusRef.current = null
        if (!snapshot || !gridRef.current) return
        playWall(gridRef.current, snapshot, (id) => {
            forget(id)
            cool(id)
        })
        if (refocus)
            gridRef.current.querySelector<HTMLElement>(refocus)?.focus({ preventScroll: true })
    }, [openId])

    useLayoutEffect(() => {
        const snapshot = filterRef.current
        filterRef.current = null
        if (snapshot && gridRef.current) playFilter(gridRef.current, snapshot)
    }, [query])

    useEffect(() => {
        if (!openId) return
        function onKeyDown(event: KeyboardEvent) {
            if (event.key === 'Escape') {
                if (event.target instanceof HTMLElement && isTyping(event.target))
                    event.target.blur()
                else open(null)
                return
            }
            if (event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target)) return
            const row = gridRef.current?.querySelector(`[data-wall-row="${openId}"]`)
            if (!(event.target instanceof Node) || !row?.contains(event.target)) return
            if (event.key.toLowerCase() !== 'e') return
            if (event.target instanceof Element && event.target.closest('[data-editor]'))
                row.querySelector<HTMLElement>('[data-edit]')?.focus({ preventScroll: true })
            setEditing((current) => !current)
        }
        addEventListener('keydown', onKeyDown)
        return () => removeEventListener('keydown', onKeyDown)
    }, [opened])

    return (
        <div className='pk'>
            <WallOrderScript entries={source} featuredId={featuredId} layout={layout} />
            {header(search)}
            <div className='flex flex-wrap items-center border-y border-(--color-border-subtle)'>
                <InstallCommand {...install} />
                <div className='flex grow items-center justify-end gap-3 px-3 sm:grow-0'>
                    <a
                        className='font-mono text-[11px] text-muted-foreground hover:text-foreground focus-visible:text-foreground'
                        href={`/r#${install.collection}`}
                    >
                        Catalogue
                    </a>
                    <SetupButton
                        key={install.collection}
                        prompt={setupPrompt(install.collection, install.command, source)}
                    />
                </div>
            </div>
            <div className='overflow-x-clip [overflow-anchor:none]'>
                <WallSteps />
                {finder ? (
                    <WallSearch
                        count={searching ? `${entries.length} of ${source.length}` : ''}
                        label={finder.label}
                        onChange={changeQuery}
                        onSubmit={() => {
                            if (!searching || !entries[0] || entries[0].id === openId) return
                            open(entries[0].id)
                            setAnnouncement(`${entries[0].name} opened`)
                        }}
                        query={query}
                        suggest={finder.suggest}
                    />
                ) : null}
                <p className='sr-only' role='status'>
                    {announcement}
                </p>
                <div
                    className={cn(
                        'relative -mr-px grid grid-flow-dense',
                        dense ? 'grid-cols-3 sm:grid-cols-6' : 'grid-cols-2 sm:grid-cols-3'
                    )}
                    ref={gridRef}
                >
                    {entries.map((entry) => {
                        const state = rowState(entry.id)
                        const isOpen = state === 'open'
                        const place = tiles.indexOf(entry.id)
                        const more = ready && !searching && !isOpen && place >= tileLimit
                        const peek = more && !expanded && place < tileLimit + columns
                        const hidden =
                            isOpen ||
                            (!ready && place >= initialCount) ||
                            (more && !expanded && !peek)
                        const panel = isOpen ? opened : closing.find(({ id }) => id === entry.id)
                        return (
                            <Fragment key={entry.id}>
                                <WallTile
                                    dense={dense}
                                    favorite={favoriteButton(entry, dense ? 'dense' : 'tile')}
                                    hidden={hidden}
                                    hoverPlays={hoverPlays}
                                    id={entry.id}
                                    more={more}
                                    name={entry.name}
                                    peek={peek}
                                    onOpen={() => open(entry.id)}
                                    onWarm={(pressed) => {
                                        if (!state && (canWarm?.(entry) ?? true))
                                            warm(entry.id, pressed)
                                    }}
                                    onWarmCancel={cancel}
                                    order={ready && !isOpen ? place * 2 : undefined}
                                >
                                    {(ready ? !hidden : place < initialCount)
                                        ? illustration(entry)
                                        : null}
                                </WallTile>
                                {state ? (
                                    <WallRow
                                        below={panel?.below}
                                        id={entry.id}
                                        name={entry.name}
                                        order={ready && isOpen ? opened?.order : undefined}
                                        state={state}
                                    >
                                        <Detail
                                            editing={editing}
                                            entry={entry}
                                            favorite={favoriteButton(entry, 'detail')}
                                            install={install.command}
                                            onClose={() => open(null)}
                                            onEditingChange={setEditing}
                                            side={
                                                panel?.side ??
                                                previewSide(tiles.indexOf(entry.id), layout)
                                            }
                                            still={!touched}
                                        />
                                    </WallRow>
                                ) : null}
                            </Fragment>
                        )
                    })}
                </div>
                {searching && entries.length === 0
                    ? finder?.noMatches(query.trim(), () => changeQuery(''))
                    : null}
                <button
                    aria-expanded={expanded}
                    className={cn(
                        searching && 'hidden',
                        'group/more relative flex h-16 w-full cursor-pointer items-center justify-center font-mono text-xs text-foreground outline-none',
                        !expanded && '-mt-16 after:absolute after:inset-x-0 after:bottom-0',
                        !expanded && (dense ? 'after:-top-12' : 'after:-top-28')
                    )}
                    onClick={showAll}
                    ref={moreRef}
                    type='button'
                >
                    <span className='flex h-9 items-center gap-2.5 rounded-sm bg-[color-mix(in_srgb,var(--foreground)_14%,var(--color-page-bg))] px-4 transition-[background-color,scale] duration-200 ease-out group-hover/more:bg-[color-mix(in_srgb,var(--foreground)_22%,var(--color-page-bg))] group-focus-visible/more:bg-[color-mix(in_srgb,var(--foreground)_22%,var(--color-page-bg))] group-active/more:scale-[0.97]'>
                        {expanded ? 'Show less' : `View ${tiles.length - tileLimit} more`}
                        <span aria-hidden='true'>{expanded ? '↑' : '↓'}</span>
                    </span>
                </button>
                <MoreBelow docs={docs} gridRef={gridRef} openId={openId} />
            </div>
            {favorites?.failures ? <FavoriteError failures={favorites.failures} /> : null}
            {favorites && lastFavorite ? (
                <FavoriteToast
                    isFavorite={(id) => favorites.ids.includes(id)}
                    last={lastFavorite}
                    noteFor={(id) => favorites.notes[id] ?? ''}
                    onNote={favorites.note}
                />
            ) : null}
        </div>
    )
}
