'use client'

import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent, RefCallback } from 'react'

import { cn } from '@/core/utils/cn'

const MIN_HEIGHT = 120
const MAX_HEIGHT = 960
const KEY_STEP = 32

type Drag = { startY: number; startHeight: number; height: number | null }

export type ResizableHeight = {
    height: number | null
    area: {
        ref: RefCallback<HTMLElement>
        style: CSSProperties | undefined
    }
    previewHeight: (height: number) => void
    setHeight: (height: number | null) => void
    currentHeight: () => number
}

function clamp(value: number): number {
    return Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, Math.round(value)))
}

/**
 * @name useResizableHeight
 * @description Holds a user-chosen height for editor areas. Spread `area` on every element that shares the height. Until the user drags, the CSS default height applies. `previewHeight` resizes the elements without a render, `setHeight` stores the result.
 * @example const resize = useResizableHeight(); <div {...resize.area} />
 */
export function useResizableHeight(): ResizableHeight {
    const [height, setRawHeight] = useState<number | null>(null)
    const areasRef = useRef(new Set<HTMLElement>())

    function currentHeight() {
        const [first] = areasRef.current
        return height ?? first?.getBoundingClientRect().height ?? MIN_HEIGHT
    }

    function attach(element: HTMLElement | null) {
        const areas = areasRef.current
        if (!element) return
        areas.add(element)
        return () => {
            areas.delete(element)
        }
    }

    function previewHeight(next: number) {
        for (const element of areasRef.current) element.style.height = `${clamp(next)}px`
    }

    return {
        height,
        area: { ref: attach, style: height === null ? undefined : { height } },
        previewHeight,
        setHeight: (next) => setRawHeight(next === null ? null : clamp(next)),
        currentHeight
    }
}

type Props = {
    resize: ResizableHeight
    label?: string
    className?: string
}

/**
 * @name ResizeHandle
 * @description Horizontal grip that changes the height from `useResizableHeight` by dragging, or with the arrow keys when focused. Double-click or Enter resets to the default height.
 * @example <ResizeHandle resize={resize} label="Resize editors" />
 */
export function ResizeHandle({ resize, label = 'Resize editor height', className }: Props) {
    const dragRef = useRef<Drag | null>(null)
    const [dragging, setDragging] = useState(false)
    const [measured, setMeasured] = useState(MIN_HEIGHT)

    useEffect(() => setMeasured(clamp(resize.currentHeight())), [])

    function onPointerDown(event: PointerEvent<HTMLDivElement>) {
        event.preventDefault()
        event.currentTarget.setPointerCapture(event.pointerId)
        dragRef.current = {
            startY: event.clientY,
            startHeight: resize.currentHeight(),
            height: null
        }
        setDragging(true)
    }

    function onPointerMove(event: PointerEvent<HTMLDivElement>) {
        const drag = dragRef.current
        if (!drag) return
        drag.height = drag.startHeight + event.clientY - drag.startY
        resize.previewHeight(drag.height)
    }

    function endDrag() {
        const height = dragRef.current?.height ?? null
        if (height !== null) resize.setHeight(height)
        dragRef.current = null
        setDragging(false)
    }

    function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
            event.preventDefault()
            const direction = event.key === 'ArrowUp' ? -1 : 1
            const step = event.shiftKey ? KEY_STEP * 3 : KEY_STEP
            resize.setHeight(resize.currentHeight() + direction * step)
        }
        if (event.key === 'Enter') {
            event.preventDefault()
            resize.setHeight(null)
        }
    }

    return (
        <div
            role='separator'
            aria-orientation='horizontal'
            aria-label={`${label}. Arrow keys to change, Enter to reset.`}
            aria-valuemin={MIN_HEIGHT}
            aria-valuemax={MAX_HEIGHT}
            aria-valuenow={resize.height ?? measured}
            tabIndex={0}
            data-tip='Drag to resize, double-click to reset'
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onDoubleClick={() => resize.setHeight(null)}
            onKeyDown={onKeyDown}
            className={cn(
                'group/resize flex h-3 cursor-row-resize touch-none items-center justify-center outline-none select-none',
                className
            )}
        >
            <span
                aria-hidden
                className={cn(
                    'h-0.5 w-8 rounded-full bg-foreground/20 transition-colors duration-150 group-hover/resize:bg-foreground/50 group-focus-visible/resize:bg-foreground/60',
                    dragging && 'bg-foreground/60'
                )}
            />
        </div>
    )
}
