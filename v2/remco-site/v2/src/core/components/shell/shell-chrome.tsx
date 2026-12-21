'use client'

import { useEffect, useRef } from 'react'

import { useReducedMotion } from '@/core/hooks/use-reduced-motion'

const MARK_STEP = 128
const TICK_STEP = 8
const EQ_STRIDE = 16
const EQ_MS = 2600
const EQ_STEPS = 16
const EQ_ATTACK = 0.14
const EQ_REACH = 10
const EQ_OPACITY = 0.3
const EQ_IDLE_MS = 1500
const RAILS_QUERY = '(min-width: 776px)'

function pad(value: number, length = 2) {
    return String(Math.max(0, Math.round(value))).padStart(length, '0')
}

function writeLabel(label: HTMLElement | null, text: string) {
    if (label && label.textContent !== text) label.textContent = text
}

function tickLength(top: number) {
    if (top % MARK_STEP === 0) return 12
    if (top % 32 === 0) return 8
    return 4
}

function smoothstep(value: number) {
    const x = Math.min(1, Math.max(0, value))
    return x * x * (3 - 2 * x)
}

function equalizerLevel(band: number, progress: number) {
    const time = progress * EQ_MS
    const noise =
        Math.sin(time / 260 + band * 0.35) +
        Math.sin(time / 410 - band * 0.6) +
        Math.sin(time / 330 + band * 0.2)
    const envelope = smoothstep(progress / EQ_ATTACK) * smoothstep((1 - progress) / (1 - EQ_ATTACK))
    return smoothstep(0.5 + noise / 5) * envelope
}

function whenIdle(callback: () => void) {
    if ('requestIdleCallback' in window) {
        const id = requestIdleCallback(callback, { timeout: EQ_IDLE_MS })
        return () => cancelIdleCallback(id)
    }
    const id = setTimeout(callback, 0)
    return () => clearTimeout(id)
}

function playBar(rail: HTMLElement, top: number, band: number) {
    const length = tickLength(top)
    const reach = top % MARK_STEP === 0 ? 2 : EQ_REACH
    const line = document.createElement('i')
    line.className = 'ps-blip'
    line.style.top = `${top}px`
    line.style.width = `${length}px`
    rail.appendChild(line)
    const frames = Array.from({ length: EQ_STEPS + 1 }, (_, step) => {
        const level = equalizerLevel(band, step / EQ_STEPS)
        return {
            transform: `scaleX(${(1 + (reach * level) / length).toFixed(3)})`,
            opacity: level * EQ_OPACITY
        }
    })
    const animation = line.animate(frames, { duration: EQ_MS })
    animation.finished.then(
        () => line.remove(),
        () => line.remove()
    )
    return animation
}

export function ShellChrome() {
    const railLeftRef = useRef<HTMLDivElement>(null)
    const railRightRef = useRef<HTMLDivElement>(null)
    const cursorRef = useRef<HTMLDivElement>(null)
    const cursorYRef = useRef<HTMLElement>(null)
    const cursorXRef = useRef<HTMLElement>(null)
    const reduced = useReducedMotion()

    useEffect(() => {
        const column = railLeftRef.current?.parentElement
        const left = railLeftRef.current
        const right = railRightRef.current
        if (!column || !left || !right) return

        let marks = -1
        const media = matchMedia(RAILS_QUERY)
        let bounds = column.getBoundingClientRect()
        let origin = bounds.top + scrollY

        function layoutRails() {
            if (!column || !left || !right) return
            bounds = column.getBoundingClientRect()
            origin = bounds.top + scrollY
            const next = Math.max(0, Math.floor((bounds.height - 33) / MARK_STEP))
            if (!media.matches || next === marks) return
            let markup = ''
            for (let i = Math.max(marks, 0) + 1; i <= next; i++) {
                markup += `<span style="top:${i * MARK_STEP}px">${pad(i * MARK_STEP, 4)}</span>`
            }
            for (const rail of [left, right]) {
                const kept = marks < 0 ? 0 : next
                for (const mark of [...rail.querySelectorAll(':scope > span')].slice(kept))
                    mark.remove()
                rail.insertAdjacentHTML('beforeend', markup)
            }
            marks = next
        }

        const resize = new ResizeObserver(layoutRails)
        resize.observe(column)

        let pointer: { x: number; y: number } | null = null
        let pointerFrame = 0

        function paintPointer() {
            pointerFrame = 0
            const cursor = cursorRef.current
            if (!column || !cursor) return
            const rect = bounds
            const y = pointer ? pointer.y + scrollY - origin : -1
            if (!pointer || y < 0 || y > rect.height) {
                cursor.removeAttribute('data-on')
                return
            }
            const x = pointer.x - rect.left
            cursor.setAttribute('data-on', '')
            cursor.style.transform = `translateY(${Math.round(y)}px)`
            writeLabel(cursorYRef.current, `y ${pad(y, 4)}`)
            writeLabel(cursorXRef.current, x < 0 || x > rect.width ? 'x out' : `x ${pad(x, 3)}`)
        }

        function onPointerMove(event: PointerEvent) {
            if (event.pointerType !== 'mouse') return
            pointer = { x: event.clientX, y: event.clientY }
            pointerFrame ||= requestAnimationFrame(paintPointer)
        }

        function onPointerLeave() {
            pointer = null
            pointerFrame ||= requestAnimationFrame(paintPointer)
        }

        function onScroll() {
            if (pointer) pointerFrame ||= requestAnimationFrame(paintPointer)
        }

        function detach() {
            cancelAnimationFrame(pointerFrame)
            pointerFrame = 0
            pointer = null
            cursorRef.current?.removeAttribute('data-on')
            removeEventListener('pointermove', onPointerMove)
            removeEventListener('scroll', onScroll)
            document.documentElement.removeEventListener('pointerleave', onPointerLeave)
        }

        function syncRails() {
            if (!media.matches) return detach()
            layoutRails()
            addEventListener('pointermove', onPointerMove, { passive: true })
            addEventListener('scroll', onScroll, { passive: true })
            document.documentElement.addEventListener('pointerleave', onPointerLeave)
        }

        syncRails()
        media.addEventListener('change', syncRails)
        return () => {
            resize.disconnect()
            media.removeEventListener('change', syncRails)
            detach()
        }
    }, [])

    useEffect(() => {
        const left = railLeftRef.current
        const right = railRightRef.current
        const column = left?.parentElement
        if (reduced || !column || !left || !right) return
        const bars: Animation[] = []

        function play() {
            if (!column || !left || !right) return
            if (document.hidden || !matchMedia(RAILS_QUERY).matches) return
            const box = column.getBoundingClientRect()
            const from = Math.max(EQ_STRIDE, Math.ceil(-box.top / EQ_STRIDE) * EQ_STRIDE)
            const to = Math.min(column.offsetHeight, innerHeight - box.top)
            for (let top = from; top < to; top += EQ_STRIDE) {
                const band = top / TICK_STEP
                bars.push(playBar(left, top, band), playBar(right, top, band + 50))
            }
        }

        const cancel = whenIdle(play)
        return () => {
            cancel()
            for (const bar of bars) bar.cancel()
        }
    }, [reduced])

    return (
        <>
            <div aria-hidden='true' className='ps-rail ps-rail-l' ref={railLeftRef} />
            <div aria-hidden='true' className='ps-rail ps-rail-r' ref={railRightRef} />
            <div aria-hidden='true' className='ps-cursor' ref={cursorRef}>
                <i>
                    <b ref={cursorYRef}>y 0000</b>
                </i>
                <i>
                    <b ref={cursorXRef}>x 000</b>
                </i>
            </div>
        </>
    )
}
