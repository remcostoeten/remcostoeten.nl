import { cacheLife } from 'next/cache'

import { edgeCached } from '@/core/services/edge-cache'
import { accessToken, getListening, getNowPlaying } from '@/core/services/spotify'
import { reportUpstream, upstreamFailureLife } from '@/core/utils/upstream'
import type { AlbumInfo, ArtistInfo, ArtistRef, Href, Track, TrackInfo } from '@/types/semantics'

type SpotifyImage = {
    url: Href
    width: number | null
}

type SpotifyArtist = ArtistRef & {
    followers?: { total: number }
    genres?: string[]
    images?: SpotifyImage[]
}

type TopTracks = {
    tracks?: { name: string; duration_ms: number; album: { images: SpotifyImage[] } }[]
}

type ArtistAlbums = {
    items?: { name: string; release_date: string }[]
}

type SpotifyAlbum = {
    label?: string
    tracks?: { items: { id: string; name: string }[] }
}

const infoLife = { stale: 3600, revalidate: 86400, expire: 604800 }
const playedTracks = 50
const maxArtists = 4
const topTrackCount = 3

async function request<T>(path: string): Promise<T> {
    const token = await accessToken()
    if (!token) throw new Error('no access token')
    const response = await fetch(`https://api.spotify.com/v1${path}`, {
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(5000)
    })
    if (!response.ok) throw new Error(`${path.split('?')[0]} failed with ${response.status}`)
    return response.json()
}

function smallestImage(images: readonly SpotifyImage[] = [], minimum: number) {
    const large = images.filter((image) => (image.width ?? 0) >= minimum)
    return (large.at(-1) ?? images[0])?.url ?? null
}

async function loadArtist(id: string): Promise<ArtistInfo> {
    const [artist, top, albums] = await Promise.all([
        request<SpotifyArtist>(`/artists/${id}`),
        request<TopTracks>(`/artists/${id}/top-tracks?market=NL`).catch((error) =>
            reportUpstream('spotify', error)
        ),
        request<ArtistAlbums>(`/artists/${id}/albums?include_groups=album&limit=1&market=NL`).catch(
            (error) => reportUpstream('spotify', error)
        )
    ])
    const latest = albums?.items?.[0]
    return {
        id,
        name: artist.name,
        image: smallestImage(artist.images, 112),
        followers: artist.followers?.total ?? null,
        genres: artist.genres?.slice(0, 2) ?? [],
        topTracks: (top?.tracks ?? []).slice(0, topTrackCount).map((track) => ({
            name: track.name,
            image: smallestImage(track.album.images, 56),
            durationMs: track.duration_ms
        })),
        latestAlbum: latest ? { name: latest.name, year: latest.release_date.slice(0, 4) } : null
    }
}

async function loadAlbum(albumId: string, trackId: string): Promise<AlbumInfo> {
    const album = await request<SpotifyAlbum>(`/albums/${albumId}?market=NL`)
    const tracks = album.tracks?.items ?? []
    const position = tracks.findIndex((track) => track.id === trackId)
    return {
        label: album.label ?? null,
        previousTrack: position > 0 ? tracks[position - 1].name : null,
        nextTrack: position < 0 ? null : (tracks[position + 1]?.name ?? null)
    }
}

async function cachedArtist(id: string) {
    'use cache'
    const artist = await edgeCached(`spotify-artist-${id}`, infoLife.revalidate, () =>
        loadArtist(id)
    ).catch((error) => reportUpstream('spotify', error))
    cacheLife(artist ? infoLife : upstreamFailureLife)
    return artist
}

async function cachedAlbum(albumId: string, trackId: string) {
    'use cache'
    const album = await edgeCached(`spotify-album-${albumId}-${trackId}`, infoLife.revalidate, () =>
        loadAlbum(albumId, trackId)
    ).catch((error) => reportUpstream('spotify', error))
    cacheLife(album ? infoLife : upstreamFailureLife)
    return album
}

async function findPlayedTrack(id: string): Promise<Track | null> {
    const listening = await getListening(playedTracks)
    const played = listening?.tracks.find((track) => track.id === id)
    if (played) return played
    const now = await getNowPlaying()
    return now?.track.id === id ? now.track : null
}

/**
 * @name getTrackInfo
 * @description Fetches the artists and the album around a track. Only answers for tracks that are playing or were played recently, so the route cannot be used as an open Spotify proxy. Artists and albums are cached for a day. Returns null for any other track.
 * @example
 * const info = await getTrackInfo("51W4oxlhGggEUa2CPDnlix");
 */
export async function getTrackInfo(id: string): Promise<TrackInfo | null> {
    const track = await findPlayedTrack(id)
    if (!track) return null
    const [album, ...artists] = await Promise.all([
        track.details ? cachedAlbum(track.details.albumId, id) : null,
        ...(track.artists ?? []).slice(0, maxArtists).map((artist) => cachedArtist(artist.id))
    ])
    return { album, artists: artists.filter((artist) => artist !== null) }
}
