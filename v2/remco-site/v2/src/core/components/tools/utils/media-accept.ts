/**
 * @name matchesAccept
 * @description Checks a file against an `accept` attribute string such as `video/*,.mov`. A token matches by extension, by exact MIME type, or by a `type/*` wildcard, so files with an empty MIME type still pass on their extension.
 * @example matchesAccept(file, 'video/*,.mkv,.mov')
 */
export function matchesAccept(file: File, accept: string): boolean {
    const name = file.name.toLowerCase()
    const type = file.type.toLowerCase()
    return accept
        .split(',')
        .map((token) => token.trim().toLowerCase())
        .filter((token) => token !== '')
        .some((token) => {
            if (token.startsWith('.')) return name.endsWith(token)
            if (token.endsWith('/*')) return type.startsWith(token.slice(0, -1))
            return type === token
        })
}
