/**
 * @name bytesToHuman
 * @description Formats a byte count as a compact human-readable size, e.g. `3.2 MB`.
 * @example bytesToHuman(bytes)
 */
export function bytesToHuman(bytes: number): string {
    const units = ['B', 'KB', 'MB', 'GB']
    let size = bytes
    let index = 0
    while (size >= 1024 && index < units.length - 1) {
        size /= 1024
        index += 1
    }
    return `${size.toFixed(index === 0 ? 0 : 1)} ${units[index]}`
}

/**
 * @name formatSeconds
 * @description Formats a duration in seconds with two decimals, e.g. `12.50s`.
 * @example formatSeconds(seconds)
 */
export function formatSeconds(seconds: number): string {
    if (!Number.isFinite(seconds)) return '0.00s'
    return `${seconds.toFixed(2)}s`
}

/**
 * @name formatRange
 * @description Formats a time range as `start - end` using {@link formatSeconds}.
 * @example formatRange(start, end)
 */
export function formatRange(start: number, end: number): string {
    return `${formatSeconds(start)} - ${formatSeconds(end)}`
}

/**
 * @name stem
 * @description Returns a filename without its extension.
 * @example stem(filename)
 */
export function stem(filename: string): string {
    const index = filename.lastIndexOf('.')
    return index === -1 ? filename : filename.slice(0, index)
}

/**
 * @name formatTimecode
 * @description Formats seconds as minutes, seconds and hundredths, e.g. `1:04.25`.
 * @example formatTimecode(video.currentTime)
 */
export function formatTimecode(seconds: number): string {
    const safe = Number.isFinite(seconds) ? Math.max(0, seconds) : 0
    const minutes = Math.floor(safe / 60)
    const rest = (safe - minutes * 60).toFixed(2).padStart(5, '0')
    return `${minutes}:${rest}`
}
