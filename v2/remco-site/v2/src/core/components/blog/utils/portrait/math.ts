export const TAU = Math.PI * 2

/**
 * @name clamp
 * @description Keeps a number between two bounds, 0 and 1 by default.
 * @example clamp(1.4) // 1
 */
export function clamp(value: number, low = 0, high = 1) {
    return Math.max(low, Math.min(value, high))
}

/**
 * @name smooth
 * @description Smoothstep easing of a progress value, clamped to 0 and 1.
 * @example smooth(0.5) // 0.5
 */
export function smooth(progress: number) {
    const x = clamp(progress)
    return x * x * (3 - 2 * x)
}

/**
 * @name createRandom
 * @description Seeded random number generator, so the engraving looks the same on every visit.
 * @example const random = createRandom(261218)
 * random()
 */
export function createRandom(seed: number) {
    let state = seed
    return function random() {
        state = (Math.imul(state, 1664525) + 1013904223) >>> 0
        return state / 4294967296
    }
}
