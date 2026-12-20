export type Region = { x: number; y: number; w: number; h: number }

type Press = { x: number; y: number; image: HTMLCanvasElement | null; id: number }

export type Scene = {
    time: number
    commandTime: number
    focusX: number
    focusY: number
    targetX: number
    targetY: number
    cursorX: number
    cursorY: number
    tracking: boolean
    focused: boolean
    highlight: number
    press: Press | null
    shot: (Region & { image: HTMLCanvasElement; custom: boolean }) | null
    autoShot: number
    flash: number
    boost: number
    lastBlink: number
}

const NEVER = -10

/**
 * @name createScene
 * @description Creates the mutable state shared by the animation and the pointer handlers.
 * @example const scene = createScene()
 */
export function createScene(): Scene {
    return {
        time: 1.98,
        commandTime: 1.98,
        focusX: 0,
        focusY: 0,
        targetX: 0,
        targetY: 0,
        cursorX: 0,
        cursorY: 0,
        tracking: false,
        focused: false,
        highlight: -1,
        press: null,
        shot: null,
        autoShot: -1,
        flash: NEVER,
        boost: NEVER,
        lastBlink: NEVER
    }
}
