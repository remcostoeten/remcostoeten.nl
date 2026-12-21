import { COMMANDS } from '@/core/components/blog/data/portrait-scene'
import { smooth } from '@/core/components/blog/utils/portrait/math'

const { max, min } = Math

export const REMCORDER = 2
export const KUIZER = COMMANDS.length
export const REC_START = 1.8
export const REC_STOP = 8
export const SWEEP_START = 1.9
export const SWEEP_SECONDS = 4.2

const TYPING = 4.8
const CALM_SECONDS = 9

export const BEATS = [...COMMANDS, 'kuizer clean'].map((command, index) => ({
    command,
    seconds: index === REMCORDER ? 9.4 : index === KUIZER ? 8 : TYPING
}))

const STARTS = BEATS.map((_, index) =>
    BEATS.slice(0, index).reduce((sum, beat) => sum + beat.seconds, 0)
)

export const CYCLE = BEATS.reduce((sum, beat) => sum + beat.seconds, 0)
export const CLUTTERED = STARTS[KUIZER]

/**
 * @name readStory
 * @description Tells which command is being typed at a moment in the loop, how long it has been running, how far the recording is on and how tidy the field is.
 * @example const { index, age } = readStory(scene.commandTime)
 */
export function readStory(commandTime: number) {
    const moment = commandTime % CYCLE
    const index = STARTS.findLastIndex((start) => start <= moment)
    const age = moment - STARTS[index]
    const recording =
        index === REMCORDER
            ? min(smooth((age - REC_START) / 0.6), 1 - smooth((age - REC_STOP) / 0.6))
            : 0
    const tidying = index === KUIZER ? smooth((age - SWEEP_START) / SWEEP_SECONDS) : 0
    const settled = commandTime < CYCLE ? 0 : 1 - smooth(moment / CALM_SECONDS)
    return { moment, index, age, recording, tidy: max(tidying, settled) }
}

export type Story = ReturnType<typeof readStory>

/**
 * @name nextCommandTime
 * @description Finds the moment at which the next command is typed out, for a click that skips ahead.
 * @example scene.commandTime = nextCommandTime(scene.commandTime)
 */
export function nextCommandTime(commandTime: number) {
    const { moment, index } = readStory(commandTime)
    const start = index + 1 < BEATS.length ? STARTS[index + 1] : CYCLE
    return commandTime - moment + start + 1.74
}
