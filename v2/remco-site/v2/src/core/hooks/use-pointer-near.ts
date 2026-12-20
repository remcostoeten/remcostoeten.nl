'use client'

import { useEffect, useState, type RefObject } from 'react'

const checkMs = 100

/**
 * @name usePointerNear
 * @description Tracks whether the mouse is within a distance of an element, or focus is inside it, so data can load just before it is needed. Listens only while active and measures at most ten times per second. Touch is ignored.
 * @example
 * const near = usePointerNear(ref, { active: visible, distance: 160 });
 */
export function usePointerNear(
    ref: RefObject<HTMLElement | null>,
    { active, distance }: { active: boolean; distance: number }
) {
    const [near, setNear] = useState(false)

    useEffect(() => {
        const node = ref.current
        if (!node || !active) return
        let checkedAt = -checkMs

        function check(event: PointerEvent) {
            if (!node || event.pointerType === 'touch') return
            if (event.timeStamp - checkedAt < checkMs) return
            checkedAt = event.timeStamp
            const { top, right, bottom, left } = node.getBoundingClientRect()
            const { clientX: x, clientY: y } = event
            setNear(
                x > left - distance &&
                    x < right + distance &&
                    y > top - distance &&
                    y < bottom + distance
            )
        }
        function arrive() {
            setNear(true)
        }

        addEventListener('pointermove', check, { passive: true })
        node.addEventListener('focusin', arrive)
        return () => {
            setNear(false)
            removeEventListener('pointermove', check)
            node.removeEventListener('focusin', arrive)
        }
    }, [ref, active, distance])

    return near
}
