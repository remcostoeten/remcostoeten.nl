import type { TrimRange } from '../types/media'

type SeekArgs = {
    before: string[]
    after: string[]
}

/**
 * @name seekArgs
 * @description Splits a trim range into the fast input seek placed before `-i` and the duration limit placed after it. Returns empty lists when the whole clip is used.
 * @example
 * const seek = seekArgs(range)
 * const args = [...seek.before, '-i', input, ...seek.after, output]
 */
export function seekArgs(range: TrimRange | null): SeekArgs {
    if (!range) return { before: [], after: [] }
    return {
        before: range.start > 0.01 ? ['-ss', range.start.toFixed(3)] : [],
        after: ['-to', (range.end - range.start).toFixed(3)]
    }
}
