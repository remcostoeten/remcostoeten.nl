const RULER_STEPS = [0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600]
const MIN_TICK_GAP = 64

export const FRAME_SECONDS = 1 / 30

/**
 * @name clampTime
 * @description Keeps a time between zero and the clip duration.
 * @example clampTime(video.currentTime + 1, duration)
 */
export function clampTime(time: number, duration: number): number {
    return Math.min(Math.max(0, time), Math.max(0, duration))
}

/**
 * @name timeAtPointer
 * @description Converts a pointer position over a timeline track to a time in the clip.
 * @example timeAtPointer(event.clientX, track.getBoundingClientRect(), duration)
 */
export function timeAtPointer(clientX: number, rect: DOMRect, duration: number): number {
    if (rect.width <= 0) return 0
    return clampTime(((clientX - rect.left) / rect.width) * duration, duration)
}

/**
 * @name rulerTicks
 * @description Returns the tick times for a timeline ruler, spaced so labels at least 64px apart fit the given width.
 * @example rulerTicks(12.4, 640)
 */
export function rulerTicks(duration: number, width: number): number[] {
    if (duration <= 0 || width <= 0) return []
    const perSecond = width / duration
    const step = RULER_STEPS.find((candidate) => candidate * perSecond >= MIN_TICK_GAP) ?? 600
    const ticks: number[] = []
    for (let time = 0; time <= duration + 1e-6; time += step) ticks.push(Number(time.toFixed(3)))
    return ticks
}

/**
 * @name formatTick
 * @description Formats a ruler label: tenths below ten seconds when the step is finer than a second, otherwise minutes and seconds.
 * @example formatTick(1.5, 0.5)
 */
export function formatTick(time: number, step: number): string {
    if (step < 1) return `${time.toFixed(1)}s`
    const minutes = Math.floor(time / 60)
    const seconds = Math.round(time - minutes * 60)
    return `${minutes}:${String(seconds).padStart(2, '0')}`
}
