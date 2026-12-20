type MediaStatusMode = 'idle' | 'processing' | 'success' | 'error'

export type MediaStatus = {
    message: string
    mode: MediaStatusMode
}

export type TrimRange = {
    start: number
    end: number
}

export type MediaOutput = {
    url: string
    name: string
    size: number
    mime: string
}
