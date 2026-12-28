import { stillMotion } from '@/core/utils/still-motion'
import type { LemmerWeather } from '@/types/semantics'

import { SCENE_H, type HostMessage, type SceneMessage } from './lemmer-protocol'
import { describeWeather, previews } from './lemmer-weather'

type Props = {
    renderer: typeof import('./lemmer-scene') | null
    onFailure: () => void
    space: HTMLElement
    foot: HTMLElement
    canvas: HTMLCanvasElement
    inner: HTMLElement
    clock: HTMLTimeElement
    readout: HTMLButtonElement
    weather: LemmerWeather | null
}

type DigitSlot = {
    el: HTMLElement
    max: number
    value: number
    wrapped: boolean
    noTransition: boolean
    onEnd: (event: TransitionEvent) => void
}

const DIGIT_H = 16
const workers = new WeakMap<HTMLCanvasElement, Worker>()

function connect(canvas: HTMLCanvasElement, init: Extract<HostMessage, { type: 'init' }>) {
    const known = workers.get(canvas)
    if (known) {
        known.postMessage(init)
        return known
    }
    if (typeof Worker === 'undefined' || !('transferControlToOffscreen' in canvas)) return null
    const worker = new Worker(new URL('./lemmer-worker.ts', import.meta.url), { type: 'module' })
    const offscreen = canvas.transferControlToOffscreen()
    worker.postMessage({ ...init, canvas: offscreen }, [offscreen])
    workers.set(canvas, worker)
    return worker
}

/**
 * @name mountLemmerScene
 * @description Mounts the Lemmer footer. With `renderer` the scene draws on the main thread. Without it the scene draws in a worker on an OffscreenCanvas, and when the worker cannot start or paints nothing within two seconds, `onFailure` asks the caller to remount with `renderer`. This side keeps the clock reels, the weather readout and the reveal of the footer content, and forwards scroll, size, visibility and pointer input to the worker.
 * @example
 * const destroy = mountLemmerScene({ renderer, onFailure, space, foot, canvas, inner, clock, readout, weather });
 * destroy();
 */
export function mountLemmerScene({
    renderer,
    onFailure,
    space,
    foot,
    canvas,
    inner,
    clock,
    readout,
    weather
}: Props) {
    const reduceQuery = stillMotion()
    let reduced = reduceQuery.matches
    let worker: Worker | null = null
    let scene: ReturnType<typeof import('./lemmer-scene').createLemmerScene> | undefined
    let timeout = 0
    let painted = false

    function receive(message: SceneMessage) {
        if (message.type === 'cursor') canvas.style.cursor = message.value
        else {
            painted = true
            clearTimeout(timeout)
        }
    }

    if (
        renderer &&
        typeof OffscreenCanvas !== 'undefined' &&
        'transferControlToOffscreen' in canvas
    ) {
        const surface = canvas as unknown as OffscreenCanvas
        scene = renderer.createLemmerScene({ canvas: surface, weather, reduced, post: receive })
    } else if (!renderer) {
        try {
            worker = connect(canvas, { type: 'init', weather, reduced })
        } catch {
            worker = null
        }
        if (!worker) onFailure()
    }
    const timeFmt = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Amsterdam',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hourCycle: 'h23'
    })
    const clockSlots: DigitSlot[] = Array.from(clock.querySelectorAll<HTMLElement>('.lm-reel')).map(
        (el) => {
            const slot: DigitSlot = {
                el,
                max: Number(el.dataset.max ?? '9'),
                value: -1,
                wrapped: false,
                noTransition: false,
                onEnd: (event: TransitionEvent) => {
                    if (event.propertyName !== 'transform' || !slot.wrapped) return
                    slot.wrapped = false
                    slot.noTransition = true
                    slot.el.style.transition = 'none'
                    slot.el.style.transform = 'translateY(0)'
                }
            }
            el.addEventListener('transitionend', slot.onEnd)
            return slot
        }
    )
    let lastClockHms = ''
    const clockText = clock.querySelector('[data-clock-text]')
    const weatherLabel = readout.querySelector('[data-weather-label]') ?? readout
    const weatherStatus = foot.querySelector('[data-weather-status]')
    let clockTimer = 0
    let visible = false
    let preview = -1
    let scale = foot.clientHeight / SCENE_H
    let spaceTop = 0
    let viewH = innerHeight
    let lastInnerTransform = ''
    let scrollQueued = false

    function send(message: HostMessage) {
        scene?.receive(message)
        worker?.postMessage(message)
    }

    if (worker) {
        worker.onerror = onFailure
        worker.onmessage = ({ data }: MessageEvent<SceneMessage>) => receive(data)
    }

    function measure() {
        viewH = innerHeight
        spaceTop = space.getBoundingClientRect().top + scrollY
        send({ type: 'view', spaceTop, scrollY, viewH })
    }

    function reveal() {
        const top = spaceTop - scrollY
        const progress = scale ? Math.min(1, Math.max(0, (viewH - top) / (SCENE_H * scale))) : 0
        const next = reduced ? '' : `translate3d(0,${((1 - progress) * -36).toFixed(1)}px,0)`
        if (next === lastInnerTransform) return
        lastInnerTransform = next
        inner.style.transform = next
    }

    function setSlot(slot: DigitSlot, next: number, instant: boolean) {
        if (instant || slot.value < 0) {
            slot.value = next
            slot.wrapped = false
            slot.noTransition = true
            slot.el.style.transition = 'none'
            slot.el.style.transform = `translateY(${-next * DIGIT_H}px)`
            return
        }
        if (next === slot.value) {
            if (slot.wrapped) {
                slot.wrapped = false
                slot.noTransition = true
                slot.el.style.transition = 'none'
                slot.el.style.transform = `translateY(${-next * DIGIT_H}px)`
            }
            return
        }
        if (slot.wrapped) {
            slot.value = next
            slot.wrapped = false
            slot.noTransition = true
            slot.el.style.transition = 'none'
            slot.el.style.transform = `translateY(${-next * DIGIT_H}px)`
            return
        }
        const wrapping = slot.value === slot.max && next === 0
        const row = wrapping ? slot.max + 1 : next
        if (slot.noTransition) {
            slot.noTransition = false
            slot.el.style.transition = ''
        }
        slot.value = next
        slot.wrapped = wrapping
        slot.el.style.transform = `translateY(${-row * DIGIT_H}px)`
    }

    function tick(instant = false) {
        let hour = '00'
        let minute = '00'
        let second = '00'
        for (const part of timeFmt.formatToParts(new Date())) {
            if (part.type === 'hour') hour = part.value
            else if (part.type === 'minute') minute = part.value
            else if (part.type === 'second') second = part.value
        }
        const hms = `${hour}:${minute}:${second}`
        if (!instant && hms === lastClockHms) return
        lastClockHms = hms
        clock.dateTime = hms
        if (clockText) clockText.textContent = hms
        const digits = [hour[0], hour[1], minute[0], minute[1], second[0], second[1]].map(Number)
        for (let i = 0; i < clockSlots.length; i++) setSlot(clockSlots[i], digits[i], instant)
    }

    function stopClock() {
        clearTimeout(clockTimer)
        clockTimer = 0
    }

    function scheduleClock() {
        stopClock()
        if (!visible || document.hidden) return
        const delay = 1000 - (Date.now() % 1000) + 20
        clockTimer = window.setTimeout(() => {
            tick(reduced)
            scheduleClock()
        }, delay)
    }

    function showWeather() {
        const shown = preview < 0 ? null : previews[preview]
        if (shown) weatherLabel.textContent = `${shown.label} · ${preview + 1}/${previews.length}`
        else weatherLabel.textContent = weather ? describeWeather(weather) : 'Calm'
        send({ type: 'preview', index: preview })
    }

    function announceWeather() {
        showWeather()
        if (weatherStatus) weatherStatus.textContent = weatherLabel.textContent
    }

    function onReadoutClick() {
        preview = preview + 1 < previews.length ? preview + 1 : -1
        announceWeather()
    }

    function onReadoutDblClick() {
        if (preview < 0) return
        preview = -1
        announceWeather()
    }

    function onReadoutKeyDown(event: KeyboardEvent) {
        if (event.key !== 'Escape' || preview < 0) return
        preview = -1
        announceWeather()
    }

    function onScroll() {
        if (scrollQueued) return
        scrollQueued = true
        requestAnimationFrame(() => {
            scrollQueued = false
            send({ type: 'scroll', scrollY })
            reveal()
        })
    }

    function onPointerMove(event: PointerEvent) {
        const rect = canvas.getBoundingClientRect()
        send({ type: 'pointer', x: event.clientX - rect.left, y: event.clientY - rect.top })
    }

    function onCanvasClick(event: MouseEvent) {
        const rect = canvas.getBoundingClientRect()
        send({ type: 'click', x: event.clientX - rect.left, y: event.clientY - rect.top })
    }

    function onVisibility() {
        send({ type: 'hidden', value: document.hidden })
        if (document.hidden) stopClock()
        else if (visible) {
            tick(true)
            scheduleClock()
        }
    }

    function onReduceChange() {
        reduced = reduceQuery.matches
        send({ type: 'reduced', value: reduced })
        reveal()
    }

    function onWindowResize() {
        measure()
    }

    const onScreen = new IntersectionObserver(([entry]) => {
        viewH = innerHeight
        spaceTop = entry.boundingClientRect.top + scrollY
        send({ type: 'view', spaceTop, scrollY, viewH })
        visible = entry.isIntersecting
        clearTimeout(timeout)
        if (worker && visible && !painted) timeout = window.setTimeout(onFailure, 2000)
        stopClock()
        removeEventListener('scroll', onScroll)
        send({ type: 'visible', value: visible })
        if (visible) {
            tick(true)
            scheduleClock()
            addEventListener('scroll', onScroll, { passive: true })
            reveal()
            return
        }
        if (preview < 0) return
        preview = -1
        showWeather()
    })
    const resize = new ResizeObserver(() => {
        scale = foot.clientHeight / SCENE_H
        measure()
        send({
            type: 'size',
            width: foot.clientWidth,
            height: canvas.clientHeight,
            dpr: devicePixelRatio
        })
        reveal()
    })
    const docResize = new ResizeObserver(() => {
        measure()
        reveal()
    })

    tick(true)
    measure()
    reveal()
    send({ type: 'hidden', value: document.hidden })
    onScreen.observe(space)
    resize.observe(foot)
    resize.observe(canvas)
    docResize.observe(document.documentElement)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('click', onCanvasClick)
    readout.addEventListener('click', onReadoutClick)
    readout.addEventListener('dblclick', onReadoutDblClick)
    readout.addEventListener('keydown', onReadoutKeyDown)
    document.addEventListener('visibilitychange', onVisibility)
    reduceQuery.addEventListener('change', onReduceChange)
    addEventListener('resize', onWindowResize, { passive: true })
    showWeather()

    return () => {
        stopClock()
        for (const slot of clockSlots) slot.el.removeEventListener('transitionend', slot.onEnd)
        onScreen.disconnect()
        resize.disconnect()
        docResize.disconnect()
        canvas.removeEventListener('pointermove', onPointerMove)
        canvas.removeEventListener('click', onCanvasClick)
        readout.removeEventListener('click', onReadoutClick)
        readout.removeEventListener('dblclick', onReadoutDblClick)
        readout.removeEventListener('keydown', onReadoutKeyDown)
        document.removeEventListener('visibilitychange', onVisibility)
        reduceQuery.removeEventListener('change', onReduceChange)
        removeEventListener('resize', onWindowResize)
        removeEventListener('scroll', onScroll)
        clearTimeout(timeout)
        scene?.dispose()
        if (!worker) return
        worker.onerror = null
        worker.onmessage = null
        worker.postMessage({ type: 'dispose' } satisfies HostMessage)
        setTimeout(() => {
            if (canvas.isConnected || workers.get(canvas) !== worker) return
            worker.terminate()
            workers.delete(canvas)
        }, 0)
    }
}
