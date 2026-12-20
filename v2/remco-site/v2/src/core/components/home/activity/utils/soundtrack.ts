import type { Href, PublicCommit, SoundtrackEntry, Track } from '@/types/semantics'

const momentFormat = new Intl.DateTimeFormat('en-GB', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Amsterdam'
})

export const dayFormat = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
})

/**
 * @name pairSoundtrack
 * @description Pairs each commit with a track in order, cycling through the tracks when there are fewer tracks than commits.
 * @example
 * const entries = pairSoundtrack(commits, listening.tracks);
 */
export function pairSoundtrack(
    commits: readonly PublicCommit[],
    tracks: readonly Track[]
): SoundtrackEntry[] {
    if (tracks.length === 0) return []
    return commits.map((commit, index) => ({ commit, track: tracks[index % tracks.length] }))
}

/**
 * @name trackHref
 * @description Links to the track on Spotify, or to a Spotify search for it when the track has no link.
 * @example
 * const href = trackHref({ name: "Zij", artist: "Martin Morero", image });
 */
export function trackHref(track: Track): Href {
    return (
        track.url ??
        `https://open.spotify.com/search/${encodeURIComponent(`${track.artist} ${track.name}`)}`
    )
}

/**
 * @name formatDuration
 * @description Formats milliseconds as minutes and seconds.
 * @example
 * formatDuration(177752);
 */
export function formatDuration(ms: number) {
    const seconds = Math.round(ms / 1000)
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

/**
 * @name formatMoment
 * @description Formats a timestamp as day, month and time in the Amsterdam time zone, so server and client render the same text.
 * @example
 * formatMoment("2026-12-18T13:59:56.569Z");
 */
export function formatMoment(value: string) {
    return momentFormat.format(new Date(value))
}
