'use client'

import { useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'

import { Copy, Pencil, Pin, Plus, Trash2 } from 'lucide-react'

import { confirmStep } from '@/core/components/tools/shared/confirm-step'
import { Button } from '@/core/components/tools/ui/button'
import { toast } from '@/core/components/tools/ui/toast'
import { cn } from '@/core/utils/cn'

import { MAX_WORKSPACES } from '../constants'
import type { FindReplaceStore } from '../hooks/use-find-replace-store'

type Props = {
    store: FindReplaceStore
}

export function WorkspaceBar({ store }: Props) {
    const {
        workspaces,
        workspace,
        createWorkspace,
        renameWorkspace,
        duplicateWorkspace,
        deleteWorkspace,
        switchWorkspace,
        togglePinWorkspace
    } = store

    const [renamingId, setRenamingId] = useState<string | null>(null)
    const [draftName, setDraftName] = useState('')

    const navRef = useRef<HTMLElement>(null)
    const sorted = [...workspaces].sort((a, b) => Number(b.pinned) - Number(a.pinned))

    function startRename(id: string, currentName: string) {
        setRenamingId(id)
        setDraftName(currentName)
    }

    function commitRename() {
        if (renamingId && draftName.trim() !== '') {
            renameWorkspace(renamingId, draftName.trim())
        }
        setRenamingId(null)
    }

    function handleRenameKeys(event: KeyboardEvent<HTMLInputElement>) {
        if (event.key !== 'Enter' && event.key !== 'Escape') return
        event.preventDefault()
        const id = renamingId
        if (event.key === 'Enter') commitRename()
        else setRenamingId(null)
        requestAnimationFrame(() =>
            navRef.current?.querySelector<HTMLButtonElement>(`[data-workspace="${id}"]`)?.focus()
        )
    }

    function removeWorkspace(id: string, name: string) {
        if (
            !confirmStep(
                `delete-workspace-${id}`,
                `Delete workspace "${name}"? Its snapshots are removed too.`
            )
        ) {
            return
        }
        deleteWorkspace(id)
        toast.success(`Deleted “${name}”`)
    }

    return (
        <nav ref={navRef} aria-label='Workspaces' className='flex flex-wrap items-center gap-1.5'>
            <ul role='list' className='flex flex-wrap items-center gap-1.5'>
                {sorted.map((item) => {
                    const active = item.id === workspace.id
                    return (
                        <li key={item.id} className='flex items-center'>
                            {renamingId === item.id ? (
                                <input
                                    autoComplete='off'
                                    autoFocus
                                    value={draftName}
                                    aria-label={`Rename workspace ${item.name}`}
                                    onChange={(event) => setDraftName(event.target.value)}
                                    onBlur={commitRename}
                                    onKeyDown={handleRenameKeys}
                                    className='h-7 w-32 rounded-sm border border-(--color-border-subtle) bg-background px-2 text-xs focus-visible:border-foreground/45 focus-visible:outline-none'
                                />
                            ) : (
                                <button
                                    type='button'
                                    data-workspace={item.id}
                                    aria-current={active ? 'true' : undefined}
                                    onClick={() => switchWorkspace(item.id)}
                                    onDoubleClick={() => startRename(item.id, item.name)}
                                    data-tip={active ? 'Double-click to rename' : undefined}
                                    data-tip-align='start'
                                    className={cn(
                                        'flex h-7 items-center gap-1 rounded-sm border px-2.5 font-mono text-[11px] transition-colors focus-visible:border-foreground/45 focus-visible:outline-none',
                                        active
                                            ? 'border-(--color-border-subtle) bg-(--color-button-bg-hover) text-foreground'
                                            : 'border-(--color-border-subtle) text-muted-foreground hover:text-foreground'
                                    )}
                                >
                                    {item.pinned && (
                                        <Pin aria-hidden className='size-3 fill-current' />
                                    )}
                                    <span className='max-w-32 truncate'>{item.name}</span>
                                </button>
                            )}
                        </li>
                    )
                })}
            </ul>

            <div role='group' aria-label='Workspace actions' className='flex items-center gap-0.5'>
                <Button
                    variant='ghost'
                    size='sm'
                    className='size-7 p-0 text-muted-foreground hover:text-foreground'
                    tip='New workspace'
                    disabled={workspaces.length >= MAX_WORKSPACES}
                    onClick={createWorkspace}
                >
                    <Plus aria-hidden className='size-3.5' />
                </Button>
                <Button
                    variant='ghost'
                    size='sm'
                    className='size-7 p-0 text-muted-foreground hover:text-foreground'
                    tip='Rename active workspace'
                    onClick={() => startRename(workspace.id, workspace.name)}
                >
                    <Pencil aria-hidden className='size-3.5' />
                </Button>
                <Button
                    variant='ghost'
                    size='sm'
                    className='size-7 p-0 text-muted-foreground hover:text-foreground'
                    tip='Duplicate active workspace'
                    disabled={workspaces.length >= MAX_WORKSPACES}
                    onClick={() => duplicateWorkspace(workspace.id)}
                >
                    <Copy aria-hidden className='size-3.5' />
                </Button>
                <Button
                    variant='ghost'
                    size='sm'
                    className='size-7 p-0 text-muted-foreground hover:text-foreground'
                    aria-pressed={workspace.pinned}
                    tip={workspace.pinned ? 'Unpin workspace' : 'Pin workspace'}
                    onClick={() => togglePinWorkspace(workspace.id)}
                >
                    <Pin
                        aria-hidden
                        className={cn('size-3.5', workspace.pinned && 'fill-current')}
                    />
                </Button>
                <Button
                    variant='ghost'
                    size='sm'
                    className='size-7 p-0 text-muted-foreground hover:text-red-400'
                    tip='Delete active workspace'
                    onClick={() => removeWorkspace(workspace.id, workspace.name)}
                >
                    <Trash2 aria-hidden className='size-3.5' />
                </Button>
            </div>
        </nav>
    )
}
