'use client'

import { getImageProps } from 'next/image'
import { useEffect, useRef } from 'react'

import { stillMotion } from '@/core/utils/still-motion'

type Rgb = readonly [number, number, number]

type Props = {
    image: string
}

const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const grey: Rgb = [170, 170, 170]
const cell = 3
const dot = 1.5
const growMs = 320
const shrinkMs = 140

function readCover(image: HTMLImageElement) {
    const size = 12
    const canvas = document.createElement('canvas')
    canvas.width = size
    canvas.height = size
    const context = canvas.getContext('2d', { willReadFrequently: true })
    if (!context) return null
    context.drawImage(image, 0, 0, size, size)
    return context.getImageData(0, 0, size, size).data
}

function vividColor(data: Uint8ClampedArray): Rgb {
    let best = grey
    let score = 0.12
    for (let offset = 0; offset < data.length; offset += 4) {
        const [r, g, b] = data.subarray(offset, offset + 3)
        const weight = (Math.max(r, g, b) - Math.min(r, g, b)) / 255
        if (weight <= score) continue
        score = weight
        best = [r, g, b]
    }
    if (best === grey) return grey
    const scale = 225 / Math.max(...best)
    return [best[0] * scale, best[1] * scale, best[2] * scale]
}

async function coverTint(src: string) {
    const { props } = getImageProps({ alt: '', height: 48, src, width: 48 })
    const image = new window.Image()
    image.crossOrigin = 'anonymous'
    image.src = props.src
    await image.decode()
    const data = readCover(image)
    return data ? vividColor(data) : grey
}

type Wash = {
    color: Rgb
    reach: number
}

type Surface = {
    context: CanvasRenderingContext2D
    width: number
    height: number
}

function fitCanvas(canvas: HTMLCanvasElement, width: number, height: number): Surface | null {
    const ratio = Math.min(devicePixelRatio, 2)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    const context = canvas.getContext('2d')
    if (!context) return null
    context.setTransform(ratio, 0, 0, ratio, 0, 0)
    return { context, width, height }
}

function paint({ context, width, height }: Surface, { color: [r, g, b], reach }: Wash) {
    context.clearRect(0, 0, width, height)
    const radius = Math.min(width * 0.7, 480) * reach
    if (radius <= 0) return
    context.fillStyle = `rgb(${r} ${g} ${b} / 0.5)`
    const firstColumn = Math.max(0, Math.floor((width - radius) / cell))
    const firstRow = Math.max(0, Math.floor((height - radius) / cell))
    for (let row = firstRow; row * cell < height; row++) {
        for (let column = firstColumn; column * cell < width; column++) {
            const x = column * cell
            const y = row * cell
            const distance = Math.hypot(width - x, height - y) / radius
            const level = Math.max(0, 1 - distance) ** 1.5 * 0.9
            const threshold = (bayer[(row % 4) * 4 + (column % 4)] + 0.5) / 16
            if (level > threshold) context.fillRect(x, y, dot, dot)
        }
    }
}

export function SoundtrackDither({ image }: Props) {
    const ref = useRef<HTMLCanvasElement>(null)
    const washRef = useRef<Wash>({ color: grey, reach: 0 })

    useEffect(() => {
        const canvas = ref.current
        if (!canvas) return
        let frame = 0
        let cancelled = false
        let surface: Surface | null = null
        const wash = washRef.current
        const still = stillMotion().matches
        const tinted = coverTint(image).catch(() => grey)

        function spread(to: number, duration: number, done?: () => void) {
            const from = wash.reach
            const start = performance.now()
            function draw(now: number) {
                const elapsed =
                    duration > 0 ? Math.min(Math.max((now - start) / duration, 0), 1) : 1
                wash.reach = from + (to - from) * (1 - (1 - elapsed) ** 3)
                if (surface) paint(surface, wash)
                if (elapsed < 1) frame = requestAnimationFrame(draw)
                else done?.()
            }
            draw(start)
        }

        function enter() {
            void tinted.then((color) => {
                if (cancelled) return
                wash.color = color
                spread(1, still ? 0 : growMs)
            })
        }

        const observer = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect
            surface = fitCanvas(canvas, width, height)
            if (surface) paint(surface, wash)
        })
        observer.observe(canvas)

        if (still) enter()
        else spread(0, shrinkMs * wash.reach, enter)

        return () => {
            cancelled = true
            cancelAnimationFrame(frame)
            observer.disconnect()
        }
    }, [image])

    return (
        <canvas
            aria-hidden='true'
            className='pointer-events-none absolute inset-0 -z-10 size-full'
            ref={ref}
        />
    )
}
