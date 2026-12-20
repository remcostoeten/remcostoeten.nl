export type GifFps = '10' | '15' | '20' | '24'

export type GifWidth = '320' | '480' | '640' | 'original'

export type GifQuality = 'small' | 'balanced' | 'high'

export type PersistedOptions = {
    version: 1
    fps: GifFps
    width: GifWidth
    quality: GifQuality
}

export type GifPreview = {
    url: string
    size: number
    seconds: number
}
