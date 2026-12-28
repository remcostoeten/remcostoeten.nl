'use client'

import { useEffect, useRef } from 'react'

import { ChevronDown, ChevronUp, Copy, Crosshair, Eye, EyeOff, Trash2 } from 'lucide-react'

import { Button } from '@/core/components/tools/ui/button'
import { Input } from '@/core/components/tools/ui/input'
import { cn } from '@/core/utils/cn'

import type { RadiusCircle } from '../types'
import { bearing, compass, formatKm, haversineKm, PALETTE } from '../utils/geo'
import { CoordinateInput } from './coordinate-input'

type Props = {
    circles: RadiusCircle[]
    selectedId: string | null
    editable: boolean
    onSelect: (id: string) => void
    onHover: (id: string | null) => void
    onUpdate: (id: string, patch: Partial<RadiusCircle>) => void
    onRemove: (id: string) => void
    onDuplicate: (id: string) => void
    onReorder: (id: string, direction: -1 | 1) => void
    onFocus: (id: string) => void
}

export function CircleList({
    circles,
    selectedId,
    editable,
    onSelect,
    onHover,
    onUpdate,
    onRemove,
    onDuplicate,
    onReorder,
    onFocus
}: Props) {
    const rowRefs = useRef<Map<string, HTMLLIElement>>(new Map())
    const listRef = useRef<HTMLUListElement>(null)
    const emptyRef = useRef<HTMLParagraphElement>(null)

    function focusRow(index: number) {
        requestAnimationFrame(() => {
            const rows = listRef.current?.querySelectorAll<HTMLButtonElement>('[data-select]')
            if (rows?.length) rows[Math.min(index, rows.length - 1)].focus()
            else emptyRef.current?.focus()
        })
    }

    function move(button: HTMLButtonElement, id: string, direction: -1 | 1) {
        onReorder(id, direction)
        requestAnimationFrame(() => button.focus())
    }

    useEffect(() => {
        if (!selectedId) return
        rowRefs.current.get(selectedId)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }, [selectedId])

    if (circles.length === 0) {
        return (
            <p
                ref={emptyRef}
                tabIndex={-1}
                className='border border-dashed border-(--color-border-subtle) bg-(--color-card-bg) px-3 py-6 text-center text-sm text-muted-foreground outline-none'
            >
                No circles yet. Search a location or, with editing unlocked, click the map to drop
                your first radius.
            </p>
        )
    }

    const selected = circles.find((circle) => circle.id === selectedId) ?? null

    return (
        <ul ref={listRef} className='flex flex-col gap-2' role='list'>
            {circles.map((circle, index) => {
                const isSelected = circle.id === selectedId
                const distance =
                    selected && selected.id !== circle.id
                        ? haversineKm(selected.lat, selected.lng, circle.lat, circle.lng)
                        : null
                const heading =
                    selected && selected.id !== circle.id
                        ? compass(bearing(selected.lat, selected.lng, circle.lat, circle.lng))
                        : null
                return (
                    <li
                        key={circle.id}
                        ref={(node) => {
                            if (node) rowRefs.current.set(circle.id, node)
                            else rowRefs.current.delete(circle.id)
                        }}
                        className={cn(
                            'flex flex-col gap-2 border bg-(--color-card-bg) p-3 transition-colors',
                            isSelected ? 'border-foreground/30' : 'border-(--color-border-subtle)'
                        )}
                        onClick={() => onSelect(circle.id)}
                        onMouseEnter={() => onHover(circle.id)}
                        onMouseLeave={() => onHover(null)}
                    >
                        <div className='flex items-center gap-2'>
                            <button
                                type='button'
                                data-select=''
                                aria-pressed={isSelected}
                                aria-label={`Select ${circle.label} at ${circle.lat.toFixed(5)}, ${circle.lng.toFixed(5)}`}
                                onClick={(event) => {
                                    event.stopPropagation()
                                    onSelect(circle.id)
                                }}
                                className='flex size-6 shrink-0 items-center justify-center rounded-sm outline-none hover:bg-(--color-button-bg-hover) focus-visible:bg-foreground/20 aria-pressed:bg-(--color-button-bg-hover) aria-pressed:focus-visible:bg-foreground/20'
                            >
                                <span
                                    aria-hidden
                                    className='size-3 rounded-full'
                                    style={{ backgroundColor: circle.color }}
                                />
                            </button>
                            <Input
                                autoComplete='off'
                                value={circle.label}
                                readOnly={!editable}
                                onChange={(event) =>
                                    onUpdate(circle.id, {
                                        label: event.target.value
                                    })
                                }
                                onClick={(event) => event.stopPropagation()}
                                className={cn(
                                    'h-7 border-transparent bg-transparent px-1 text-sm focus-visible:border-(--color-border-subtle)',
                                    !editable && 'cursor-default'
                                )}
                                aria-label='Circle label'
                            />
                            {distance !== null && (
                                <span className='shrink-0 text-xs whitespace-nowrap text-muted-foreground tabular-nums'>
                                    {formatKm(distance)} {heading}
                                </span>
                            )}
                            <Button
                                type='button'
                                variant='ghost'
                                size='icon'
                                className='size-7 shrink-0 text-muted-foreground hover:text-foreground'
                                onClick={(event) => {
                                    event.stopPropagation()
                                    onUpdate(circle.id, {
                                        visible: !circle.visible
                                    })
                                }}
                                aria-label={circle.visible ? 'Hide circle' : 'Show circle'}
                            >
                                {circle.visible ? (
                                    <Eye className='size-3.5' />
                                ) : (
                                    <EyeOff className='size-3.5' />
                                )}
                            </Button>
                            <Button
                                type='button'
                                variant='ghost'
                                size='icon'
                                className='size-7 shrink-0 text-muted-foreground hover:text-foreground'
                                onClick={(event) => {
                                    event.stopPropagation()
                                    onFocus(circle.id)
                                }}
                                aria-label='Focus circle on map'
                            >
                                <Crosshair className='size-3.5' />
                            </Button>
                            {editable && (
                                <Button
                                    type='button'
                                    variant='ghost'
                                    size='icon'
                                    className='size-7 shrink-0 text-muted-foreground hover:text-red-400'
                                    onClick={(event) => {
                                        event.stopPropagation()
                                        onRemove(circle.id)
                                        focusRow(index)
                                    }}
                                    aria-label={`Delete ${circle.label}`}
                                >
                                    <Trash2 className='size-3.5' />
                                </Button>
                            )}
                        </div>

                        <div className='flex items-center gap-3'>
                            <input
                                type='range'
                                min={0.5}
                                max={150}
                                step={0.5}
                                value={circle.radiusKm}
                                disabled={!editable}
                                onChange={(event) =>
                                    onUpdate(circle.id, {
                                        radiusKm: Number(event.target.value)
                                    })
                                }
                                onClick={(event) => event.stopPropagation()}
                                className='h-1.5 flex-1 cursor-pointer accent-foreground disabled:cursor-not-allowed disabled:opacity-50'
                                aria-label='Radius in kilometres'
                                style={{ accentColor: circle.color }}
                            />
                            <div className='flex items-center gap-1'>
                                <Input
                                    autoComplete='off'
                                    type='number'
                                    min={0.5}
                                    step={0.5}
                                    value={circle.radiusKm}
                                    readOnly={!editable}
                                    onChange={(event) =>
                                        onUpdate(circle.id, {
                                            radiusKm: Math.max(
                                                0.5,
                                                Number(event.target.value) || 0.5
                                            )
                                        })
                                    }
                                    onClick={(event) => event.stopPropagation()}
                                    className='h-7 w-16 px-1 text-right text-sm'
                                    aria-label='Radius value'
                                />
                                <span className='text-xs text-muted-foreground'>km</span>
                            </div>
                        </div>

                        {editable && (
                            <div className='flex items-center gap-1.5'>
                                <CoordinateInput
                                    label={`Latitude of ${circle.label}`}
                                    value={circle.lat}
                                    limit={90}
                                    onCommit={(lat) => onUpdate(circle.id, { lat })}
                                />
                                <CoordinateInput
                                    label={`Longitude of ${circle.label}`}
                                    value={circle.lng}
                                    limit={180}
                                    onCommit={(lng) => onUpdate(circle.id, { lng })}
                                />
                            </div>
                        )}

                        {editable && (
                            <div className='flex items-center gap-1.5'>
                                {PALETTE.map((color) => (
                                    <button
                                        key={color}
                                        type='button'
                                        onClick={(event) => {
                                            event.stopPropagation()
                                            onUpdate(circle.id, { color })
                                        }}
                                        className={cn(
                                            'size-5 rounded-full border transition-transform hover:scale-110',
                                            circle.color === color
                                                ? 'border-foreground'
                                                : 'border-transparent'
                                        )}
                                        style={{ backgroundColor: color }}
                                        aria-label={`Set colour ${color}`}
                                        aria-pressed={circle.color === color}
                                    />
                                ))}
                                <label
                                    className='ml-1 flex size-5 cursor-pointer items-center justify-center rounded-full border border-(--color-border-subtle)'
                                    onClick={(event) => event.stopPropagation()}
                                >
                                    <input
                                        aria-label='Custom colour'
                                        type='color'
                                        value={circle.color}
                                        onChange={(event) =>
                                            onUpdate(circle.id, {
                                                color: event.target.value
                                            })
                                        }
                                        className='size-4 cursor-pointer border-0 bg-transparent p-0'
                                    />
                                </label>

                                <div className='ml-auto flex items-center gap-0.5'>
                                    <Button
                                        type='button'
                                        variant='ghost'
                                        size='icon'
                                        className='size-6 shrink-0 text-muted-foreground hover:text-foreground'
                                        aria-disabled={index === 0}
                                        onClick={(event) => {
                                            event.stopPropagation()
                                            move(event.currentTarget, circle.id, -1)
                                        }}
                                        aria-label='Move circle up'
                                    >
                                        <ChevronUp className='size-3.5' />
                                    </Button>
                                    <Button
                                        type='button'
                                        variant='ghost'
                                        size='icon'
                                        className='size-6 shrink-0 text-muted-foreground hover:text-foreground'
                                        aria-disabled={index === circles.length - 1}
                                        onClick={(event) => {
                                            event.stopPropagation()
                                            move(event.currentTarget, circle.id, 1)
                                        }}
                                        aria-label='Move circle down'
                                    >
                                        <ChevronDown className='size-3.5' />
                                    </Button>
                                    <Button
                                        type='button'
                                        variant='ghost'
                                        size='icon'
                                        className='size-6 shrink-0 text-muted-foreground hover:text-foreground'
                                        onClick={(event) => {
                                            event.stopPropagation()
                                            onDuplicate(circle.id)
                                        }}
                                        aria-label='Duplicate circle'
                                    >
                                        <Copy className='size-3.5' />
                                    </Button>
                                </div>
                            </div>
                        )}
                    </li>
                )
            })}
        </ul>
    )
}
