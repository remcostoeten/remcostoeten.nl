import { stem } from '../utils/format'
import { MAX_FILE_MB } from './constants'
import type { ImageFormat } from './types'

const HEIC_EXTENSION = /\.(?:heic|heif)$/i
const HEIC_MIME = /^image\/(?:heic|heif)$/i

export function isHeicFile(file: File): boolean {
    return HEIC_EXTENSION.test(file.name) || HEIC_MIME.test(file.type)
}

export function validateHeicFile(file: File): string | null {
    if (!isHeicFile(file)) return `${file.name} is not a HEIC or HEIF image.`
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
        return `${file.name} is larger than ${MAX_FILE_MB} MB.`
    }
    return null
}

export function outputName(
    sourceName: string,
    format: ImageFormat,
    index?: number,
    collisionDiscriminator?: number
): string {
    const multiImageSuffix = index === undefined ? '' : `-${index + 1}`
    const collisionSuffix =
        collisionDiscriminator === undefined ? '' : `-${collisionDiscriminator + 1}`
    const extension = format === 'jpeg' ? 'jpg' : 'png'
    return `${stem(sourceName)}${multiImageSuffix}${collisionSuffix}.${extension}`
}

export function outputMime(format: ImageFormat): string {
    return format === 'jpeg' ? 'image/jpeg' : 'image/png'
}

const BROWSER_READABLE = 'ERR_USER Image is already browser readable: '

export function errorText(error: unknown): string {
    if (error instanceof Error) return error.message
    if (typeof error === 'string') return error
    if (error !== null && typeof error === 'object' && 'message' in error) {
        return String(error.message)
    }
    return ''
}

export function browserReadableType(message: string): string | null {
    return message.startsWith(BROWSER_READABLE) ? message.slice(BROWSER_READABLE.length) : null
}

export function failureReason(message: string): string {
    return message.toLowerCase().includes('memory')
        ? 'the browser ran out of memory'
        : 'it could not be decoded'
}

export async function reencode(file: Blob, mime: string, quality?: number): Promise<Blob> {
    const bitmap = await createImageBitmap(file)
    const canvas = document.createElement('canvas')
    canvas.width = bitmap.width
    canvas.height = bitmap.height
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0)
    bitmap.close()
    return new Promise((resolve, reject) => {
        canvas.toBlob(
            (blob) => (blob ? resolve(blob) : reject(new Error('Could not encode the image'))),
            mime,
            quality
        )
    })
}
