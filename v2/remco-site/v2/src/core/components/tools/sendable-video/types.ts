export type GifFps = '10' | '12' | '16'

export type GifPreset = {
    fps: number
    maxWidth: number
}

export type PersistedOptions = {
    version: 1
    muteAudio: boolean
    gifFps: GifFps
}
