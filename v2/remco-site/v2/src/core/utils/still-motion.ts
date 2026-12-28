const query = '(prefers-reduced-motion: reduce)'
const storageKey = 'motion'

class StillMotion extends EventTarget {
    private media = matchMedia(query)

    constructor() {
        super()
        this.media.addEventListener('change', () => this.emit())
    }

    get matches() {
        return this.media.matches || motionPaused()
    }

    emit() {
        this.dispatchEvent(new Event('change'))
    }
}

let instance: StillMotion | undefined

/**
 * @name stillMotion
 * @description A media query look-alike that matches when the visitor asked for reduced motion or paused animations on the site. Emits `change` for both.
 * @example const still = stillMotion(); if (!still.matches) animate()
 */
export function stillMotion() {
    return (instance ??= new StillMotion())
}

/**
 * @name motionPaused
 * @description Whether the visitor paused animations with the header button.
 * @example const pressed = motionPaused()
 */
export function motionPaused() {
    return document.documentElement.dataset.motion === 'paused'
}

/**
 * @name setMotionPaused
 * @description Pauses or resumes every animation on the site and remembers the choice.
 * @example setMotionPaused(true)
 */
export function setMotionPaused(paused: boolean) {
    if (paused) document.documentElement.dataset.motion = 'paused'
    else delete document.documentElement.dataset.motion
    stillMotion().emit()
    try {
        localStorage.setItem(storageKey, paused ? 'paused' : 'on')
    } catch {
        return
    }
}
