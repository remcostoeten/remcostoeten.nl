export type GifFps = '10' | '12' | '16'

export type GifPreset = {
    fps: number
    maxWidth: number
}

type StatusMode = 'idle' | 'processing' | 'success' | 'error'

export type Status = {
    message: string
    mode: StatusMode
}

type OutputKind = 'mp4' | 'gif'

export type OutputFile = {
    url: string
    name: string
    size: number
    kind: OutputKind
}

export type PersistedOptions = {
    version: 1
    muteAudio: boolean
    gifFps: GifFps
}
