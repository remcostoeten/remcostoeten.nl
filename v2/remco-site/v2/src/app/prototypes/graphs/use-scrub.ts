import { useState, type KeyboardEvent, type PointerEvent } from 'react'

export function useScrub(columns: number, rows = 1) {
    const [picked, setPicked] = useState<number | null>(null)
    const last = columns * rows - 1
    const steps: Record<string, number> = {
        ArrowLeft: -1,
        ArrowRight: 1,
        ArrowUp: rows > 1 ? -columns : 0,
        ArrowDown: rows > 1 ? columns : 0
    }

    function onPointerMove(event: PointerEvent<HTMLElement>) {
        const box = event.currentTarget.getBoundingClientRect()
        const column = Math.floor(((event.clientX - box.left) / box.width) * columns)
        const row = Math.floor(((event.clientY - box.top) / box.height) * rows)
        const inside = column >= 0 && column < columns && row >= 0 && row < rows
        setPicked(inside ? row * columns + column : null)
    }

    function onKeyDown(event: KeyboardEvent<HTMLElement>) {
        const step = steps[event.key]
        if (!step) return
        event.preventDefault()
        setPicked((value) => Math.max(0, Math.min(last, (value ?? last) + step)))
    }

    return {
        picked,
        bind: {
            onBlur: () => setPicked(null),
            onFocus: () => setPicked((value) => value ?? last),
            onKeyDown,
            onPointerDown: onPointerMove,
            onPointerLeave: () => setPicked(null),
            onPointerMove,
            role: 'group',
            tabIndex: 0
        }
    }
}
