import type { Pen } from '../portrait/pen'

export type Pointer = {
    x: number
    y: number
    active: boolean
}

export type Frame = {
    pen: Pen
    time: number
    acted: number
    pointer: Pointer
}

export type Design = {
    seed: number
    glow: string
    start: number
    auto?: number
    steps: readonly ((pen: Pen) => void)[]
    live: (frame: Frame) => void
    act?: (time: number, pointer: Pointer) => void
}
