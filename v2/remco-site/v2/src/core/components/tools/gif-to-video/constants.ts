import type { MediaJobConfig } from '../hooks/use-media-job'
import type { PersistedOptions, VideoFormat, VideoQuality } from './types'

export const STORAGE_KEY = 'tools:gif-to-video:v1'

export const MAX_INPUT_MB = 300

export const ACCEPTED_INPUT = 'image/gif,.gif'

export const INPUT_DIR = '/g2v_input'

export const OUTPUT_NAMES: Record<VideoFormat, string> = {
    mp4: 'g2v_output.mp4',
    webm: 'g2v_output.webm'
}

export const OUTPUT_MIMES: Record<VideoFormat, string> = {
    mp4: 'video/mp4',
    webm: 'video/webm'
}

export const FORMAT_OPTIONS = [
    { value: 'mp4', label: 'MP4', hint: 'H.264, plays everywhere' },
    { value: 'webm', label: 'WebM', hint: 'VP9, smaller, browsers only' }
] as const satisfies readonly {
    value: VideoFormat
    label: string
    hint: string
}[]

export const QUALITY_OPTIONS = [
    { value: 'small', label: 'Small', hint: 'Most compression, softer image' },
    {
        value: 'balanced',
        label: 'Balanced',
        hint: 'Good size/quality tradeoff'
    },
    { value: 'high', label: 'High', hint: 'Near-lossless, largest file' }
] as const satisfies readonly {
    value: VideoQuality
    label: string
    hint: string
}[]

export const DEFAULT_OPTIONS: PersistedOptions = {
    version: 1,
    format: 'mp4',
    quality: 'balanced'
}

export const MEDIA_CONFIG: MediaJobConfig = {
    toolKey: STORAGE_KEY,
    inputDir: INPUT_DIR,
    accept: ACCEPTED_INPUT,
    maxInputMb: MAX_INPUT_MB,
    noun: 'GIF',
    idleMessage: 'Select a GIF to get started.',
    loadedMessage: 'GIF loaded. Pick a format and convert.',
    rejectMessage: 'That file is not a GIF. Pick an animated .gif file.',
    failureLabel: 'Conversion failed',
    memoryHint: 'Try a smaller GIF.'
}
