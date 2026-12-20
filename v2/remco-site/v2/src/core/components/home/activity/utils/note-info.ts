import type { CommitInfo, TrackInfo } from '@/types/semantics'

const tracks = new Map<string, Promise<TrackInfo | null>>()
const commits = new Map<string, Promise<CommitInfo | null>>()

function once<T>(known: Map<string, Promise<T | null>>, url: string) {
    const loading =
        known.get(url) ??
        fetch(url, { priority: 'low' })
            .then((response): Promise<T> | null => (response.ok ? response.json() : null))
            .catch(() => null)
            .then((info) => {
                if (!info) known.delete(url)
                return info
            })
    known.set(url, loading)
    return loading
}

function decodeAhead(src: string) {
    const image = new Image()
    image.src = src
    void image.decode().catch(() => undefined)
}

/**
 * @name loadTrackInfo
 * @description Loads the artists and album around a track once per page visit and decodes the artist photos ahead of time, so opening a note only paints. A failed request is forgotten, so the next call tries again.
 * @example
 * const info = await loadTrackInfo(track.id);
 */
export async function loadTrackInfo(id: string) {
    const info = await once(tracks, `/api/track-info/${id}`)
    for (const { image } of info?.artists ?? []) if (image) decodeAhead(image)
    return info
}

/**
 * @name loadCommitInfo
 * @description Loads the size of a commit and a summary of its repository once per page visit. Takes the commit URL. A failed request is forgotten, so the next call tries again.
 * @example
 * const info = await loadCommitInfo(commit.url);
 */
export function loadCommitInfo(url: string) {
    return once(commits, `/api/commit-info/${url.split('/').at(-1)}`)
}
