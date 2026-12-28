import { stillMotion } from '@/core/utils/still-motion'

import { GOLD, HEIGHT, JADE, MAX_DENSITY, WIDTH } from '../../data/portrait-scene'
import { createAura } from './aura'
import { createEngraving } from './engraving'
import { createFace } from './face'
import { createField } from './field'
import { clamp } from './math'
import { context, createPen } from './pen'
import { createReel } from './reel'
import { createScene, type Region, type Scene } from './scene'
import { KUIZER, nextCommandTime, readStory, REMCORDER } from './story'
import { createTools } from './tools'

const { abs, ceil, exp, hypot, max, min } = Math

const KIEKJE_SECONDS = 6.4
const SAMPLE_SECONDS = 0.135
const MIN_REGION = 9
const MIN_FRAME_MS = 15
const MIN_TOUCH_FRAME_MS = 30
const IDLE_FRAME_MS = 32
const MAX_PIXEL_RATIO = 2
const WIDTH_STEP = 16

function sharpWidth(art: HTMLCanvasElement) {
    const ratio = min(devicePixelRatio, MAX_PIXEL_RATIO)
    const pixels = ceil((art.clientWidth * ratio) / WIDTH_STEP) * WIDTH_STEP
    return clamp(pixels, WIDTH / 2, WIDTH * MAX_DENSITY)
}

function nextTask() {
    return new Promise<void>((resolve) => setTimeout(resolve))
}

async function buildStage(scene: Scene, art: HTMLCanvasElement, font: string, width: number) {
    const pen = createPen(art, font, width / WIDTH)
    const engraving = createEngraving(pen)
    for (const step of engraving.steps) {
        step()
        await nextTask()
    }
    const face = createFace(scene, pen, engraving)
    const aura = createAura(scene, pen)
    const reel = createReel(scene, pen, { art, head: face.head })
    const tools = createTools(pen)
    const field = await createField(engraving.sky, scene.time, readStory(scene.commandTime))
    return { width, pen, engraving, face, aura, reel, tools, field }
}

/**
 * @name mountPortrait
 * @description Builds the animated portrait in short tasks at the resolution it is shown at, then runs it until the signal aborts. It draws at 30 fps until the pointer is on it, pauses off screen and, under reduced motion, draws one still frame that only redraws on input.
 * @example await mountPortrait(canvas, 'monospace', controller.signal)
 */
export async function mountPortrait(art: HTMLCanvasElement, font: string, signal: AbortSignal) {
    const scene = createScene()
    const minFrame = matchMedia('(pointer: coarse)').matches ? MIN_TOUCH_FRAME_MS : MIN_FRAME_MS
    const reduceMotion = stillMotion()
    let stage = await buildStage(scene, art, font, sharpWidth(art))
    if (signal.aborted) return stage.field.stop()
    let building = false
    let visible = false
    let frame = 0
    let last = 0
    let sampled = -1
    let snapping = true

    function show() {
        art.width = stage.width
        art.height = (stage.width / WIDTH) * HEIGHT
        sampled = -1
        draw()
    }

    async function rebuild() {
        if (building) return
        building = true
        const next = await buildStage(scene, art, font, sharpWidth(art))
        building = false
        if (signal.aborted) return next.field.stop()
        scene.press = null
        stage.field.stop()
        stage = next
        show()
    }

    function resize() {
        if (sharpWidth(art) > stage.width) void rebuild()
    }

    function draggedRegion(x: number, y: number): Region {
        return {
            x: min(x, scene.cursorX),
            y: min(y, scene.cursorY),
            w: abs(scene.cursorX - x),
            h: abs(scene.cursorY - y)
        }
    }

    function draw() {
        const { time, press } = scene
        const { pen, engraving, face, aura, reel, tools, field } = stage
        if (press?.image) {
            pen.begin(art)
            pen.blit(press.image, true)
            reel.drawSelection(draggedRegion(press.x, press.y), time, 1, false)
            return
        }
        const story = readStory(scene.commandTime)
        const { index, age } = story
        const power = max(
            exp(-(((age - 1.86) / 0.49) ** 2)),
            clamp(1 - (time - scene.boost) / 1.15)
        )
        face.draw(time, story, power)
        if (sampled < 0) {
            reel.fill()
            sampled = time
        } else if (time - sampled > SAMPLE_SECONDS) {
            reel.remember()
            sampled = time
        }
        pen.begin(art)
        field.draw(pen, time, story)
        aura.drawRadiance(time, power)
        tools.drawClutter(time, story)
        reel.drawRibbon(time, index, age, -1)
        reel.drawRibbon(time, index, age, 1)
        aura.drawStreams(time, index, age)
        tools.drawCrescent(time, story)
        pen.blit(face.head)
        tools.drawViewfinder(time, story)
        if (time % KIEKJE_SECONDS < 0.1) snapping = index !== REMCORDER && index !== KUIZER
        if (snapping && (time - scene.flash > 1.43 || !scene.shot?.custom)) reel.drawKiekje(time)
        reel.drawPrint(time)
        if (scene.tracking) {
            pen.g.globalCompositeOperation = 'lighter'
            pen.glow(scene.cursorX, scene.cursorY, 56, scene.highlight >= 0 ? GOLD : JADE, 0.2)
            pen.g.globalCompositeOperation = 'source-over'
        }
        pen.blit(engraving.grain)
    }

    function tick(now: number) {
        frame = 0
        if (!visible || document.hidden) return
        const gap = scene.tracking || scene.press ? minFrame : max(minFrame, IDLE_FRAME_MS)
        if (last && now - last < gap) return wake()
        const still = reduceMotion.matches
        const seconds = last && !still ? min(0.05, (now - last) / 1000) : 0
        last = now
        if (!scene.press?.image) {
            scene.time += seconds
            scene.commandTime += seconds
            const follow = 1 - exp(-seconds * 12)
            scene.focusX += (scene.targetX - scene.focusX) * follow
            scene.focusY += (scene.targetY - scene.focusY) * follow
        }
        draw()
        if (!scene.press?.image && !still) wake()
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

    function runCommand() {
        scene.commandTime = nextCommandTime(scene.commandTime)
        scene.lastBlink = scene.time + 0.14
        scene.boost = scene.time
        wake()
    }

    function locate(event: PointerEvent) {
        const box = art.getBoundingClientRect()
        const x = ((event.clientX - box.left) / box.width - 0.5) * WIDTH
        const y = ((event.clientY - box.top) / box.height) * HEIGHT
        scene.cursorX = clamp(x, -WIDTH / 2, WIDTH / 2)
        scene.cursorY = clamp(y, 0, HEIGHT)
        scene.targetX = clamp(scene.cursorX / 164, -1, 1)
        scene.targetY = clamp((scene.cursorY - 182) / 142, -1, 1)
        scene.highlight = stage.engraving.keys.findIndex(
            (key) => hypot(key.x - scene.cursorX, key.y - scene.cursorY) < 11
        )
    }

    function cancel() {
        scene.press = null
        scene.highlight = -1
        scene.tracking = false
        scene.targetX = 0
        scene.targetY = 0
        last = 0
        wake()
    }

    function move(event: PointerEvent) {
        if (!event.isPrimary || (!scene.press && event.pointerType === 'touch')) return
        locate(event)
        scene.tracking = true
        freeze()
        wake()
    }

    function freeze() {
        const { press } = scene
        if (!press || press.image) return
        const region = draggedRegion(press.x, press.y)
        if (region.w < MIN_REGION || region.h < MIN_REGION) return
        press.image = stage.pen.sheet()
        context(press.image).drawImage(art, 0, 0)
    }

    function leave() {
        if (!scene.press) cancel()
    }

    function drop() {
        if (scene.press) cancel()
    }

    function press(event: PointerEvent) {
        if (!event.isPrimary || event.button !== 0 || scene.press) return
        locate(event)
        art.setPointerCapture(event.pointerId)
        scene.press = { x: scene.cursorX, y: scene.cursorY, image: null, id: event.pointerId }
    }

    function release(event: PointerEvent) {
        const held = scene.press
        if (!held || held.id !== event.pointerId) return
        locate(event)
        const region = draggedRegion(held.x, held.y)
        if (held.image && region.w >= MIN_REGION && region.h >= MIN_REGION) {
            stage.reel.capture(held.image, region, true)
            scene.boost = scene.time
        } else runCommand()
        scene.press = null
        last = 0
        if (event.pointerType !== 'mouse') cancel()
        wake()
    }

    function type(event: KeyboardEvent) {
        if (event.key === 'Escape') cancel()
        if (event.key !== 'Enter' && event.key !== ' ') return
        event.preventDefault()
        if (event.repeat) return
        cancel()
        runCommand()
    }

    function focus() {
        scene.focused = art.matches(':focus-visible')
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
    art.addEventListener('pointerdown', press, { signal })
    art.addEventListener('pointerup', release, { signal })
    art.addEventListener('pointercancel', cancel, { signal })
    art.addEventListener('lostpointercapture', drop, { signal })
    art.addEventListener('keydown', type, { signal })
    art.addEventListener('focus', focus, { signal })
    art.addEventListener('blur', focus, { signal })

    signal.addEventListener('abort', () => {
        cancelAnimationFrame(frame)
        views.disconnect()
        stage.field.stop()
    })
}
