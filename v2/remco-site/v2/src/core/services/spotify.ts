import { cacheLife } from 'next/cache'

import { edgeCached } from '@/core/services/edge-cache'
import { reportUpstream, upstreamFailureLife } from '@/core/utils/upstream'
import type { ArtistRef, Href, IsoDateTime, NowPlaying, Track } from '@/types/semantics'

type SpotifyTrack = {
    id: string
    name: string
    type: string
    artists: ArtistRef[]
    album: {
        id: string
        name: string
        album_type: string
        release_date: string
        total_tracks: number
        images: { url: Href; width: number | null }[]
    }
    duration_ms: number
    popularity: number
    track_number: number
    external_urls: { spotify: Href }
}

type Play = {
    track: SpotifyTrack
    playedAt: IsoDateTime | null
}

type CurrentlyPlaying = {
    is_playing: boolean
    progress_ms: number | null
    item: SpotifyTrack | null
}

type Listening = {
    playing: boolean
    tracks: Track[]
}

type RecentlyPlayed = {
    items?: { track: SpotifyTrack; played_at: IsoDateTime }[]
}

const api = 'https://api.spotify.com/v1/me/player'
const historySize = 50
const nowPlayingLife = { stale: 10, revalidate: 10, expire: 20 }
const listeningLife = { stale: 30, revalidate: 60, expire: 86400 }

export async function accessToken() {
    'use cache'
    cacheLife({ stale: 3000, revalidate: 3000, expire: 3300 })

    const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = process.env
    const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN
    if (!id || !secret || !refreshToken) {
        reportUpstream(
            'spotify',
            'SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET or SPOTIFY_REFRESH_TOKEN is not set'
        )
        return null
    }

    const response = await fetch('https://accounts.spotify.com/api/token', {
        method: 'POST',
        headers: {
            Authorization: `Basic ${btoa(`${id}:${secret}`)}`,
            'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: refreshToken }),
        signal: AbortSignal.timeout(5000)
    })
    const body: { access_token?: string } = response.ok ? await response.json() : {}
    if (!body.access_token) {
        const message = `token refresh failed with ${response.status}`
        reportUpstream('spotify', message)
        throw new Error(message)
    }
    return body.access_token
}

function toTrack({ track, playedAt }: Play): Track | null {
    const images = track.album.images
    const image = images.find((item) => (item.width ?? 0) <= 300) ?? images[0]
    if (track.type !== 'track' || !image) return null
    return {
        id: track.id,
        name: track.name,
        artist: track.artists.map((artist) => artist.name).join(', '),
        artists: track.artists.map(({ id, name }) => ({ id, name })),
        image: image.url,
        url: track.external_urls.spotify,
        details: {
            album: track.album.name,
            albumId: track.album.id,
            albumType: track.album.album_type,
            year: track.album.release_date.slice(0, 4),
            trackNumber: track.track_number,
            totalTracks: track.album.total_tracks,
            durationMs: track.duration_ms,
            popularity: track.popularity,
            playedAt
        }
    }
}

async function loadListening(limit: number): Promise<Listening | null> {
    const token = await accessToken()
    if (!token) return null
    const init = {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(5000)
    }
    const [current, recent] = await Promise.all([
        fetch(`${api}/currently-playing`, init),
        fetch(`${api}/recently-played?limit=${historySize}`, init)
    ])
    if (!recent.ok) throw new Error(`recently-played failed with ${recent.status}`)
    if (!current.ok) reportUpstream('spotify', `currently-playing failed with ${current.status}`)

    const now: CurrentlyPlaying | null = current.status === 200 ? await current.json() : null
    const history: RecentlyPlayed = await recent.json()
    if (!Array.isArray(history.items)) throw new Error('recently-played response has no items')
    const playing = Boolean(now?.is_playing && now.item?.type === 'track')
    const plays: Play[] = [
        ...(playing && now?.item ? [{ track: now.item, playedAt: null }] : []),
        ...history.items.map((item) => ({ track: item.track, playedAt: item.played_at }))
    ]
    const seen = new Set<string>()
    const tracks = plays
        .filter(({ track }) => !seen.has(track.id) && Boolean(seen.add(track.id)))
        .map(toTrack)
        .filter((track): track is Track => track !== null)
        .slice(0, limit)
    return tracks.length > 0 ? { playing, tracks } : null
}

/**
 * @name getListening
 * @description Fetches the Spotify track playing right now plus the most recently played tracks, without duplicates. Cached for one minute; failures are logged. Returns null without credentials or when Spotify is unreachable.
 * @example
 * const listening = await getListening(7);
 */
export async function getListening(limit: number): Promise<Listening | null> {
    'use cache'

    const listening = await edgeCached(`spotify-listening-${limit}`, listeningLife.revalidate, () =>
        loadListening(limit)
    ).catch((error) => reportUpstream('spotify', error))
    cacheLife(listening ? listeningLife : upstreamFailureLife)
    return listening
}

async function loadNowPlaying() {
    'use cache'
    cacheLife(nowPlayingLife)

    const token = await accessToken().catch(() => null)
    if (!token) return null
    const response = await fetch(`${api}/currently-playing`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(5000)
    }).catch((error) => reportUpstream('spotify', error))
    if (!response || response.status === 204) return null
    if (!response.ok)
        return reportUpstream('spotify', `currently-playing failed with ${response.status}`)

    const now: CurrentlyPlaying = await response.json()
    const track = now.is_playing && now.item && toTrack({ track: now.item, playedAt: null })
    if (!track || !now.item) return null
    return {
        track,
        durationMs: now.item.duration_ms,
        startedAt: Date.now() - (now.progress_ms ?? 0)
    }
}

/**
 * @name getNowPlaying
 * @description Fetches the Spotify track playing right now with its position. All visitors share one Spotify call per ten seconds; the position is recalculated per call. Returns null when nothing plays, when the track has ended since, or when Spotify is unreachable.
 * @example
 * const now = await getNowPlaying();
 */
export async function getNowPlaying(): Promise<NowPlaying | null> {
    const now = await loadNowPlaying()
    if (!now) return null
    const { track, durationMs, startedAt } = now
    const progressMs = Math.max(0, Date.now() - startedAt)
    return progressMs < durationMs ? { track, durationMs, progressMs } : null
}
