import type { ActivityInfo, TrackInfo } from '@/types/semantics'

const tracks = new Map<string, Promise<TrackInfo | null>>()
const activities = new Map<string, Promise<ActivityInfo | null>>()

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
 * @name loadActivityInfo
 * @description Loads the description and size of an activity and a summary of its repository once per page visit. A failed request is forgotten, so the next call tries again.
 * @example
 * const info = await loadActivityInfo(activity.id);
 */
export function loadActivityInfo(id: string) {
    return once(activities, `/api/activity-info/${encodeURIComponent(id)}`)
}
