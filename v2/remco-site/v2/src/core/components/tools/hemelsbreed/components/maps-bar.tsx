'use client'

import { useEffect, useRef, useState } from 'react'

import {
    Check,
    ChevronDown,
    FilePlus2,
    Map as MapIcon,
    Pencil,
    Save,
    SaveAll,
    Trash2
} from 'lucide-react'

import { Button } from '@/core/components/tools/ui/button'
import { Input } from '@/core/components/tools/ui/input'
import { cn } from '@/core/utils/cn'

import type { SavedMap } from '../types'

type Props = {
    maps: SavedMap[]
    activeMapId: string | null
    dirty: boolean
    onSave: () => void
    onSaveAsNew: () => void
    onNew: () => void
    onOpen: (id: string) => void
    onRename: (id: string, name: string) => void
    onDelete: (id: string) => void
}

function formatWhen(timestamp: number): string {
    try {
        return new Date(timestamp).toLocaleString()
    } catch {
        return ''
    }
}

export function MapsBar({
    maps,
    activeMapId,
    dirty,
    onSave,
    onSaveAsNew,
    onNew,
    onOpen,
    onRename,
    onDelete
}: Props) {
    const [open, setOpen] = useState(false)
    const [renamingId, setRenamingId] = useState<string | null>(null)
    const [draftName, setDraftName] = useState('')
    const rootRef = useRef<HTMLDivElement>(null)
    const triggerRef = useRef<HTMLButtonElement>(null)

    const active = maps.find((map) => map.id === activeMapId) ?? null

    useEffect(() => {
        if (!open) return
        function onClick(event: MouseEvent) {
            if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
        }
        window.addEventListener('mousedown', onClick)
        return () => window.removeEventListener('mousedown', onClick)
    }, [open])

    function close() {
        setOpen(false)
        triggerRef.current?.focus()
    }

    function focusMap(id: string) {
        requestAnimationFrame(() =>
            rootRef.current?.querySelector<HTMLButtonElement>(`[data-map="${id}"]`)?.focus()
        )
    }

    function remove(id: string, index: number) {
        onDelete(id)
        requestAnimationFrame(() => {
            const rows = rootRef.current?.querySelectorAll<HTMLButtonElement>('[data-map]')
            if (rows?.length && document.activeElement === document.body)
                rows[Math.min(index, rows.length - 1)].focus()
            else if (document.activeElement === document.body) triggerRef.current?.focus()
        })
    }

    function commitRename(id: string) {
        const trimmed = draftName.trim()
        if (trimmed) onRename(id, trimmed)
        setRenamingId(null)
    }

    return (
        <div
            ref={rootRef}
            className='relative flex items-center gap-2'
            onKeyDown={(event) => {
                if (event.key === 'Escape' && open) close()
            }}
            onBlur={(event) => {
                const next = event.relatedTarget
                if (next && !event.currentTarget.contains(next)) setOpen(false)
            }}
        >
            <Button
                ref={triggerRef}
                type='button'
                variant='outline'
                size='sm'
                className='h-9 min-w-0 flex-1 justify-between gap-2'
                onClick={() => setOpen((value) => !value)}
                aria-expanded={open}
            >
                <span className='flex min-w-0 items-center gap-2'>
                    <MapIcon aria-hidden className='size-4 shrink-0' />
                    <span className='truncate'>{active ? active.name : 'Unsaved map'}</span>
                    {dirty && (
                        <>
                            <span
                                aria-hidden
                                className='size-1.5 shrink-0 rounded-full bg-amber-400'
                            />
                            <span className='sr-only'>Unsaved changes</span>
                        </>
                    )}
                </span>
                <ChevronDown aria-hidden className='size-4 shrink-0 opacity-60' />
            </Button>

            <Button
                type='button'
                variant={dirty ? 'default' : 'outline'}
                size='sm'
                className='h-9 shrink-0 gap-1.5'
                onClick={onSave}
                title={active ? 'Save changes to this map' : 'Save as a new map'}
            >
                <Save aria-hidden className='size-4' />
                Save
            </Button>

            {open && (
                <div className='absolute top-full left-0 z-[1000] mt-1 w-[min(20rem,80vw)] border border-(--color-border-subtle) bg-(--color-card-bg) p-1.5 shadow-lg'>
                    <div className='flex gap-1.5 border-b border-(--color-border-subtle) p-1 pb-2'>
                        <Button
                            type='button'
                            variant='ghost'
                            size='sm'
                            className='h-8 flex-1 justify-start gap-1.5 text-xs'
                            onClick={() => {
                                onNew()
                                close()
                            }}
                        >
                            <FilePlus2 aria-hidden className='size-3.5' />
                            New map
                        </Button>
                        <Button
                            type='button'
                            variant='ghost'
                            size='sm'
                            className='h-8 flex-1 justify-start gap-1.5 text-xs'
                            onClick={() => {
                                onSaveAsNew()
                                close()
                            }}
                        >
                            <SaveAll aria-hidden className='size-3.5' />
                            Save as new
                        </Button>
                    </div>

                    {maps.length === 0 ? (
                        <p className='px-2 py-4 text-center text-xs text-muted-foreground'>
                            No saved maps yet. Save the current circles to start a collection.
                        </p>
                    ) : (
                        <ul className='max-h-72 overflow-y-auto py-1' role='list'>
                            {maps.map((map, index) => {
                                const isActive = map.id === activeMapId
                                const isRenaming = map.id === renamingId
                                return (
                                    <li key={map.id}>
                                        <div
                                            className={cn(
                                                'group flex items-center gap-1 rounded-sm px-1.5 py-1',
                                                isActive && 'bg-(--color-button-bg-hover)'
                                            )}
                                        >
                                            {isRenaming ? (
                                                <Input
                                                    autoComplete='off'
                                                    autoFocus
                                                    value={draftName}
                                                    onChange={(event) =>
                                                        setDraftName(event.target.value)
                                                    }
                                                    onKeyDown={(event) => {
                                                        if (
                                                            event.key !== 'Enter' &&
                                                            event.key !== 'Escape'
                                                        )
                                                            return
                                                        event.preventDefault()
                                                        event.stopPropagation()
                                                        if (event.key === 'Enter')
                                                            commitRename(map.id)
                                                        else setRenamingId(null)
                                                        focusMap(map.id)
                                                    }}
                                                    onBlur={() => commitRename(map.id)}
                                                    className='h-7 flex-1 px-1 text-sm'
                                                    aria-label='Map name'
                                                />
                                            ) : (
                                                <button
                                                    type='button'
                                                    data-map={map.id}
                                                    className='flex min-w-0 flex-1 items-center gap-2 rounded-sm py-1 text-left outline-none focus-visible:bg-foreground/10'
                                                    onClick={() => {
                                                        onOpen(map.id)
                                                        close()
                                                    }}
                                                >
                                                    <Check
                                                        aria-hidden
                                                        className={cn(
                                                            'size-3.5 shrink-0',
                                                            isActive ? 'opacity-100' : 'opacity-0'
                                                        )}
                                                    />
                                                    <span className='flex min-w-0 flex-col'>
                                                        <span className='truncate text-sm'>
                                                            {map.name}
                                                        </span>
                                                        <span className='truncate text-[11px] text-muted-foreground'>
                                                            {map.circles.length}{' '}
                                                            {map.circles.length === 1
                                                                ? 'circle'
                                                                : 'circles'}{' '}
                                                            · {formatWhen(map.updatedAt)}
                                                        </span>
                                                    </span>
                                                </button>
                                            )}

                                            {!isRenaming && (
                                                <span className='flex shrink-0 items-center opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100'>
                                                    <Button
                                                        type='button'
                                                        variant='ghost'
                                                        size='icon'
                                                        className='size-7 text-muted-foreground hover:text-foreground'
                                                        onClick={() => {
                                                            setDraftName(map.name)
                                                            setRenamingId(map.id)
                                                        }}
                                                        aria-label={`Rename ${map.name}`}
                                                    >
                                                        <Pencil className='size-3.5' />
                                                    </Button>
                                                    <Button
                                                        type='button'
                                                        variant='ghost'
                                                        size='icon'
                                                        className='size-7 text-muted-foreground hover:text-red-400'
                                                        onClick={() => remove(map.id, index)}
                                                        aria-label={`Delete ${map.name}`}
                                                    >
                                                        <Trash2 className='size-3.5' />
                                                    </Button>
                                                </span>
                                            )}
                                        </div>
                                    </li>
                                )
                            })}
                        </ul>
                    )}
                </div>
            )}
        </div>
    )
}
