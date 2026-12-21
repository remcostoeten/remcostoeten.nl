import type { MediaJobConfig } from '../hooks/use-media-job'
import type { GifFps, GifPreset, PersistedOptions } from './types'

export const STORAGE_KEY = 'tools:sendable-video:v1'

export const MAX_INPUT_MB = 500

export const ACCEPTED_INPUT = 'video/*,.mkv,.mov,.m4v,.webm,.avi'

export const INPUT_DIR = '/sendable_input'

export const OUTPUT_MP4 = 'sendable_output.mp4'

export const OUTPUT_GIF = 'sendable_output.gif'

export const GIF_PRESETS: Record<GifFps, GifPreset> = {
    '10': { fps: 10, maxWidth: 480 },
    '12': { fps: 12, maxWidth: 720 },
    '16': { fps: 16, maxWidth: 960 }
}

export const GIF_FPS_OPTIONS = [
    { value: '10', label: '10 fps', hint: 'Smallest file, max 480px wide' },
    { value: '12', label: '12 fps', hint: 'Balanced, max 720px wide' },
    { value: '16', label: '16 fps', hint: 'Smoothest, max 960px wide' }
] as const satisfies readonly { value: GifFps; label: string; hint: string }[]

export const DEFAULT_OPTIONS: PersistedOptions = {
    version: 1,
    muteAudio: false,
    gifFps: '12'
}

export const MEDIA_CONFIG: MediaJobConfig = {
    toolKey: STORAGE_KEY,
    inputDir: INPUT_DIR,
    accept: ACCEPTED_INPUT,
    maxInputMb: MAX_INPUT_MB,
    noun: 'source',
    idleMessage: 'Select a video to get started.',
    loadedMessage: 'Video loaded. Trim if you want, then export.',
    rejectMessage: 'That file is not a video. Pick an MP4, MOV, MKV, WEBM or AVI file.',
    failureLabel: 'Export failed',
    memoryHint: 'Try a shorter or smaller video.'
}
