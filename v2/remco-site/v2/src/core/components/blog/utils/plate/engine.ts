import { stillMotion } from '@/core/utils/still-motion'

import { HEIGHT, MAX_DENSITY, WIDTH } from '../../data/portrait-scene'
import { clamp } from '../portrait/math'
import { createPen } from '../portrait/pen'
import type { Design, Pointer } from './design'
import { speckle } from './ornament'

const { ceil, max, min } = Math

const MIN_FRAME_MS = 15
const MIN_TOUCH_FRAME_MS = 30
const IDLE_FRAME_MS = 32
const MAX_PIXEL_RATIO = 2
const WIDTH_STEP = 16
const NEVER = -100

function sharpWidth(art: HTMLCanvasElement) {
    const ratio = min(devicePixelRatio, MAX_PIXEL_RATIO)
    const pixels = ceil((art.clientWidth * ratio) / WIDTH_STEP) * WIDTH_STEP
    return clamp(pixels, WIDTH / 2, WIDTH * MAX_DENSITY)
}

function nextTask() {
    return new Promise<void>((resolve) => setTimeout(resolve))
}

async function buildStage(design: Design, art: HTMLCanvasElement, font: string, width: number) {
    const pen = createPen(art, font, width / WIDTH)
    const plate = pen.sheet()
    for (const step of design.steps) {
        pen.begin(plate)
        step(pen)
        await nextTask()
    }
    const grain = pen.sheet()
    pen.begin(grain)
    speckle(pen, design.seed)
    return { width, pen, plate, grain }
}

/**
 * @name mountPlate
 * @description Engraves a project plate in short tasks at the resolution it is shown at, then animates it until the signal aborts. It draws at 30 fps until the pointer is on it, pauses off screen and, under reduced motion, draws one still frame that only redraws on input. A click, Enter or Space runs the plate's action.
 * @example await mountPlate(canvas, 'monospace', createDesign(), controller.signal)
 */
export async function mountPlate(
    art: HTMLCanvasElement,
    font: string,
    design: Design,
    signal: AbortSignal
) {
    const minFrame = matchMedia('(pointer: coarse)').matches ? MIN_TOUCH_FRAME_MS : MIN_FRAME_MS
    const reduceMotion = stillMotion()
    const pointer: Pointer = { x: 0, y: 0, active: false }
    let stage = await buildStage(design, art, font, sharpWidth(art))
    if (signal.aborted) return
    let building = false
    let visible = false
    let frame = 0
    let last = 0
    let time = design.start
    let acted = NEVER

    function show() {
        art.width = stage.width
        art.height = (stage.width / WIDTH) * HEIGHT
        draw()
    }

    async function rebuild() {
        if (building) return
        building = true
        const next = await buildStage(design, art, font, sharpWidth(art))
        building = false
        if (signal.aborted) return
        stage = next
        show()
    }

    function resize() {
        if (sharpWidth(art) > stage.width) void rebuild()
    }

    function draw() {
        const { pen, plate, grain } = stage
        pen.begin(art)
        pen.blit(plate, true)
        design.live({ pen, time, acted, pointer })
        if (pointer.active) {
            pen.g.globalCompositeOperation = 'lighter'
            pen.glow(pointer.x, pointer.y, 64, design.glow, 0.16)
            pen.g.globalCompositeOperation = 'source-over'
        }
        pen.blit(grain)
    }

    function act() {
        acted = time
        design.act?.(time, pointer)
    }

    function tick(now: number) {
        frame = 0
        if (!visible || document.hidden) return
        const gap = pointer.active ? minFrame : max(minFrame, IDLE_FRAME_MS)
        if (last && now - last < gap) return wake()
        const still = reduceMotion.matches
        const seconds = last && !still ? min(0.05, (now - last) / 1000) : 0
        last = now
        time += seconds
        if (design.auto && !still && time - max(acted, design.start) > design.auto) act()
        draw()
        if (!still) wake()
    }

    function wake() {
        if (!frame && visible && !document.hidden) frame = requestAnimationFrame(tick)
    }

    function sync() {
        cancelAnimationFrame(frame)
        frame = 0
        last = 0
        wake()
    }

    function locate(event: MouseEvent) {
        const box = art.getBoundingClientRect()
        pointer.x = clamp(
            ((event.clientX - box.left) / box.width - 0.5) * WIDTH,
            -WIDTH / 2,
            WIDTH / 2
        )
        pointer.y = clamp(((event.clientY - box.top) / box.height) * HEIGHT, 0, HEIGHT)
    }

    function move(event: PointerEvent) {
        if (!event.isPrimary || event.pointerType === 'touch') return
        locate(event)
        pointer.active = true
        wake()
    }

    function leave() {
        pointer.active = false
        last = 0
        wake()
    }

    function click(event: MouseEvent) {
        if (event.button !== 0) return
        locate(event)
        act()
        last = 0
        wake()
    }

    function type(event: KeyboardEvent) {
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        if (event.repeat) return
        act()
        last = 0
        wake()
    }

    show()
    const views = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
        sync()
    })
    views.observe(art)
    document.addEventListener('visibilitychange', sync, { signal })
    reduceMotion.addEventListener('change', sync, { signal })
    window.addEventListener('resize', resize, { signal })
    art.addEventListener('contextrestored', rebuild, { signal })
    art.addEventListener('pointermove', move, { signal })
    art.addEventListener('pointerleave', leave, { signal })
    art.addEventListener('click', click, { signal })
    art.addEventListener('keydown', type, { signal })

    signal.addEventListener('abort', () => {
        cancelAnimationFrame(frame)
        views.disconnect()
    })
}
