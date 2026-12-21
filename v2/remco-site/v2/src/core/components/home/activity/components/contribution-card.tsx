'use client'

import {
    useEffect,
    useRef,
    useState,
    type KeyboardEvent,
    type PointerEvent,
    type ReactNode
} from 'react'

import { useInView } from '@/core/hooks/use-in-view'
import { useReducedMotion } from '@/core/hooks/use-reduced-motion'
import type { IsoDate } from '@/types/semantics'

import { contributionLevel, formatContributionDay } from '../utils/contributions'

type Props = {
    days: readonly number[]
    start: IsoDate
    label: string
    weeks: number
    months: ReactNode
    legend: ReactNode
}

type Fade = {
    from: number
    to: number
    start: number
}

const moves: Record<string, number> = {
    ArrowLeft: -7,
    ArrowRight: 7,
    ArrowUp: -1,
    ArrowDown: 1,
    Home: -Infinity,
    End: Infinity
}

const GAP = 2
const RADIUS = 2
const STAGGER_MS = 900
const FADE_MS = 360
const POP_MS = 520
const HOVER_MS = 120
const levelAlpha = [0.06, 0.16, 0.32, 0.56, 0.88]
const easeOut = bezier(0, 0, 0.58, 1)
const easePop = bezier(0.34, 1.56, 0.64, 1)

function bezier(x1: number, y1: number, x2: number, y2: number) {
    function at(t: number, a: number, b: number) {
        return ((1 - 3 * b + 3 * a) * t + (3 * b - 6 * a)) * t * t + 3 * a * t
    }
    return (x: number) => {
        if (x <= 0) return 0
        if (x >= 1) return 1
        let low = 0
        let high = 1
        let t = x
        for (let i = 0; i < 20; i++) {
            if (at(t, x1, x2) < x) low = t
            else high = t
            t = (low + high) / 2
        }
        return at(t, y1, y2)
    }
}

export function ContributionCard({ days, start, label, weeks, months, legend }: Props) {
    const alphas = days.map((count) => levelAlpha[contributionLevel(count)])
    const cardRef = useRef<HTMLDivElement>(null)
    const gridRef = useRef<HTMLCanvasElement>(null)
    const tipRef = useRef<HTMLSpanElement>(null)
    const activeRef = useRef(-1)
    const startRef = useRef<number | null>(null)
    const delaysRef = useRef<number[]>([])
    const fadesRef = useRef(new Map<number, Fade>())
    const drawRef = useRef(() => {})
    const [announcement, setAnnouncement] = useState('')
    const inView = useInView(gridRef, { threshold: 0.4, once: true })
    const reduced = useReducedMotion()

    useEffect(() => {
        const canvas = gridRef.current
        const context = canvas?.getContext('2d')
        if (!canvas || !context) return
        let frame = 0
        let color = ''
        let width = 0
        let height = 0
        let full = true

        function readColor() {
            full = true
            if (canvas) color = getComputedStyle(canvas).color
        }

        function draw() {
            frame = 0
            if (!canvas || !context) return
            const now = performance.now()
            const start = startRef.current
            const scale = canvas.width / width || 1
            const cellWidth = (width - GAP * (weeks - 1)) / weeks
            const cellHeight = (height - GAP * 6) / 7
            const fades = fadesRef.current
            let busy = false
            context.setTransform(scale, 0, 0, scale, 0, 0)
            if (full) context.clearRect(0, 0, width, height)
            context.fillStyle = color
            if (start === null || !width || !height) return
            if (!full) {
                for (const index of fades.keys()) {
                    const x = Math.floor(index / 7) * (cellWidth + GAP)
                    const y = (index % 7) * (cellHeight + GAP)
                    context.clearRect(x - GAP / 2, y - GAP / 2, cellWidth + GAP, cellHeight + GAP)
                    context.globalAlpha =
                        alphas[index] + (1 - alphas[index]) * highlightAt(index, now)
                    context.beginPath()
                    context.roundRect(x, y, cellWidth, cellHeight, RADIUS)
                    context.fill()
                }
                context.globalAlpha = 1
                if (fades.size) schedule()
                return
            }
            for (let index = 0; index < alphas.length; index++) {
                const elapsed = now - start - (delaysRef.current[index] ?? 0)
                const shown = easeOut(elapsed / FADE_MS)
                if (shown <= 0) {
                    busy = true
                    continue
                }
                const size = 0.4 + 0.6 * easePop(elapsed / POP_MS)
                if (elapsed < POP_MS) busy = true
                const highlight = highlightAt(index, now)
                const width = cellWidth * size
                const height = cellHeight * size
                const x = Math.floor(index / 7) * (cellWidth + GAP) + (cellWidth - width) / 2
                const y = (index % 7) * (cellHeight + GAP) + (cellHeight - height) / 2
                context.globalAlpha = shown * (alphas[index] + (1 - alphas[index]) * highlight)
                context.beginPath()
                context.roundRect(x, y, width, height, RADIUS * size)
                context.fill()
            }
            context.globalAlpha = 1
            full = busy
            if (busy || fades.size) schedule()
        }

        function highlightAt(index: number, now: number) {
            const fades = fadesRef.current
            const fade = fades.get(index)
            if (!fade) return activeRef.current === index ? 1 : 0
            const progress = Math.min(1, (now - fade.start) / HOVER_MS)
            if (progress === 1) fades.delete(index)
            return fade.from + (fade.to - fade.from) * progress
        }

        function schedule() {
            if (!frame) frame = requestAnimationFrame(draw)
        }

        function resize() {
            if (!canvas) return
            const ratio = devicePixelRatio || 1
            width = canvas.clientWidth
            height = canvas.clientHeight
            full = true
            canvas.width = Math.round(width * ratio)
            canvas.height = Math.round(height * ratio)
            cancelAnimationFrame(frame)
            draw()
        }

        readColor()
        drawRef.current = schedule
        const sizes = new ResizeObserver(resize)
        sizes.observe(canvas)
        const theme = new MutationObserver(() => {
            readColor()
            schedule()
        })
        theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
        return () => {
            cancelAnimationFrame(frame)
            sizes.disconnect()
            theme.disconnect()
            drawRef.current = () => {}
        }
    }, [weeks, alphas])

    useEffect(() => {
        if (startRef.current !== null) return
        if (reduced) {
            startRef.current = -Infinity
            drawRef.current()
            return
        }
        if (!inView) return
        delaysRef.current = alphas.map(() => Math.round(Math.random() ** 1.6 * STAGGER_MS))
        startRef.current = performance.now()
        drawRef.current()
    }, [inView, reduced])

    function cellAt(event: PointerEvent<HTMLCanvasElement>) {
        const canvas = event.currentTarget
        const cellWidth = (canvas.clientWidth - GAP * (weeks - 1)) / weeks
        const cellHeight = (canvas.clientHeight - GAP * 6) / 7
        const { offsetX, offsetY } = event.nativeEvent
        const column = Math.floor(offsetX / (cellWidth + GAP))
        const row = Math.floor(offsetY / (cellHeight + GAP))
        const insideCell =
            offsetX - column * (cellWidth + GAP) <= cellWidth &&
            offsetY - row * (cellHeight + GAP) <= cellHeight
        const index = column * 7 + row
        if (!insideCell || column < 0 || row < 0 || row > 6 || index >= alphas.length) return -1
        return index
    }

    function fadeCell(index: number, to: number) {
        if (index < 0) return
        const now = performance.now()
        const fades = fadesRef.current
        const fade = fades.get(index)
        const current = fade
            ? fade.from + (fade.to - fade.from) * Math.min(1, (now - fade.start) / HOVER_MS)
            : 1 - to
        fades.set(index, { from: current, to, start: now })
    }

    function showTip(target: number) {
        const canvas = gridRef.current
        const tip = tipRef.current
        const card = cardRef.current
        if (!canvas || !tip || !card) return ''
        const index = Math.max(0, Math.min(alphas.length - 1, target))
        if (index !== activeRef.current) {
            fadeCell(activeRef.current, 0)
            fadeCell(index, 1)
            activeRef.current = index
            drawRef.current()
        }
        const count = days[index]
        const date = formatContributionDay(start, index)
        const amount = document.createElement('b')
        amount.textContent = count ? String(count) : 'No'
        const cellWidth = (canvas.clientWidth - GAP * (weeks - 1)) / weeks
        const cellHeight = (canvas.clientHeight - GAP * 6) / 7
        const center = canvas.offsetLeft + Math.floor(index / 7) * (cellWidth + GAP) + cellWidth / 2
        const y = canvas.offsetTop + (index % 7) * (cellHeight + GAP)
        const right = card.clientWidth - 4
        const noun = count === 1 ? 'contribution' : 'contributions'
        tip.replaceChildren(amount, ` ${noun} · ${date}`)
        tip.style.transform = `translate(clamp(4px, calc(${center}px - 50%), calc(${right}px - 100%)), calc(${y - 6}px - 100%))`
        tip.setAttribute('data-show', '')
        return `${count || 'No'} ${noun} on ${date}`
    }

    function hideTip() {
        fadeCell(activeRef.current, 0)
        activeRef.current = -1
        drawRef.current()
        tipRef.current?.removeAttribute('data-show')
    }

    function onPointerMove(event: PointerEvent<HTMLCanvasElement>) {
        const index = cellAt(event)
        if (index >= 0 && index !== activeRef.current) showTip(index)
    }

    function onKeyDown(event: KeyboardEvent<HTMLCanvasElement>) {
        if (!(event.key in moves)) return
        event.preventDefault()
        const step = moves[event.key]
        const last = alphas.length - 1
        const target = step === -Infinity ? 0 : step === Infinity ? last : activeRef.current + step
        setAnnouncement(showTip(target))
    }

    return (
        <div ref={cardRef} className='ps-card-in ac-card'>
            {months}
            <canvas
                ref={gridRef}
                className='ac-grid'
                tabIndex={0}
                role='application'
                aria-roledescription='contribution graph'
                aria-label={label}
                style={{ aspectRatio: `${weeks} / 7` }}
                onPointerMove={onPointerMove}
                onPointerLeave={hideTip}
                onFocus={() =>
                    setAnnouncement(
                        showTip(activeRef.current < 0 ? alphas.length - 1 : activeRef.current)
                    )
                }
                onBlur={hideTip}
                onKeyDown={onKeyDown}
            />
            <span ref={tipRef} className='ac-tip' aria-hidden='true' />
            {legend}
            <span className='sr-only' aria-live='polite'>
                {announcement}
            </span>
        </div>
    )
}
