import type { Href, RepoActivity, SoundtrackEntry, Track } from '@/types/semantics'

const momentFormat = new Intl.DateTimeFormat('en-GB', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Europe/Amsterdam'
})

/**
 * @name pairSoundtrack
 * @description Pairs each activity with a track in order, cycling through the tracks when there are fewer tracks than activities.
 * @example
 * const entries = pairSoundtrack(activities, listening.tracks);
 */
export function pairSoundtrack(
    activities: readonly RepoActivity[],
    tracks: readonly Track[]
): SoundtrackEntry[] {
    if (tracks.length === 0) return []
    return activities.map((activity, index) => ({ activity, track: tracks[index % tracks.length] }))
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

/**
 * @name formatClock
 * @description Formats a playback position as minutes and seconds, rounded down so a timer never runs ahead.
 * @example
 * formatClock(61900);
 */
export function formatClock(ms: number) {
    const seconds = Math.max(0, Math.floor(ms / 1000))
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

/**
 * @name formatAgo
 * @description Formats how long ago a timestamp was, from minutes up to years. Timestamps in the future, from a commit on a machine with a wrong clock, read as just now.
 * @example
 * formatAgo("2026-12-18T13:59:56Z", Date.now());
 */
export function formatAgo(value: string, now: number) {
    const minutes = Math.round((now - new Date(value).getTime()) / 60000)
    if (minutes < 2) return 'just now'
    if (minutes < 60) return `${minutes} min ago`
    const hours = Math.round(minutes / 60)
    if (hours < 24) return `${hours} h ago`
    const days = Math.round(hours / 24)
    if (days === 1) return 'yesterday'
    if (days < 14) return `${days} days ago`
    if (days < 60) return `${Math.round(days / 7)} weeks ago`
    if (days < 365) return `${Math.round(days / 30)} months ago`
    const years = Math.round(days / 365)
    return years === 1 ? '1 year ago' : `${years} years ago`
}
