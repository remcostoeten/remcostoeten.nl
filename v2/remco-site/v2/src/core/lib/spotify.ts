import { cacheLife, cacheTag } from "next/cache";
import type { Track } from "@/core/components/home/intro/data/tracks";
import { edgeCached } from "@/core/lib/edge-cache";
import type { Href, IsoDateTime } from "@/types/semantics";

type SpotifyTrack = {
  id: string;
  name: string;
  type: string;
  artists: { name: string }[];
  album: {
    name: string;
    album_type: string;
    release_date: string;
    total_tracks: number;
    images: { url: Href; width: number | null }[];
  };
  duration_ms: number;
  popularity: number;
  track_number: number;
  external_urls: { spotify: Href };
};

type Play = {
  track: SpotifyTrack;
  playedAt: IsoDateTime | null;
};

type CurrentlyPlaying = {
  is_playing: boolean;
  item: SpotifyTrack | null;
};

type Listening = {
  playing: boolean;
  tracks: Track[];
};

type RecentlyPlayed = {
  items?: { track: SpotifyTrack; played_at: IsoDateTime }[];
};

const api = "https://api.spotify.com/v1/me/player";

async function accessToken() {
  "use cache";
  cacheLife({ stale: 3000, revalidate: 3000, expire: 3300 });

  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = process.env;
  const refreshToken = process.env.SPOTIFY_REFRESH_TOKEN;
  if (!id || !secret || !refreshToken) return null;

  const response = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${id}:${secret}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: refreshToken }),
    signal: AbortSignal.timeout(5000),
  });
  const body: { access_token?: string } = response.ok ? await response.json() : {};
  if (!body.access_token) throw new Error(`Spotify token refresh failed with ${response.status}`);
  return body.access_token;
}

function toTrack({ track, playedAt }: Play): Track | null {
  const images = track.album.images;
  const image = images.find((item) => (item.width ?? 0) <= 300) ?? images[0];
  if (track.type !== "track" || !image) return null;
  return {
    name: track.name,
    artist: track.artists.map((artist) => artist.name).join(", "),
    image: image.url,
    url: track.external_urls.spotify,
    details: {
      album: track.album.name,
      albumType: track.album.album_type,
      year: track.album.release_date.slice(0, 4),
      trackNumber: track.track_number,
      totalTracks: track.album.total_tracks,
      durationMs: track.duration_ms,
      popularity: track.popularity,
      playedAt,
    },
  };
}

async function loadListening(limit: number): Promise<Listening | null> {
  try {
    const token = await accessToken();
    if (!token) return null;
    const init = {
      headers: { Authorization: `Bearer ${token}` },
      signal: AbortSignal.timeout(5000),
    };
    const [current, recent] = await Promise.all([
      fetch(`${api}/currently-playing`, init),
      fetch(`${api}/recently-played?limit=20`, init),
    ]);
    if (!recent.ok) return null;

    const now: CurrentlyPlaying | null = current.status === 200 ? await current.json() : null;
    const history: RecentlyPlayed = await recent.json();
    const playing = Boolean(now?.is_playing && now.item?.type === "track");
    const plays: Play[] = [
      ...(playing && now?.item ? [{ track: now.item, playedAt: null }] : []),
      ...(history.items ?? []).map((item) => ({ track: item.track, playedAt: item.played_at })),
    ];
    const seen = new Set<string>();
    const tracks = plays
      .filter(({ track }) => !seen.has(track.id) && Boolean(seen.add(track.id)))
      .map(toTrack)
      .filter((track): track is Track => track !== null)
      .slice(0, limit);
    return tracks.length > 0 ? { playing, tracks } : null;
  } catch {
    return null;
  }
}

/**
 * @name getListening
 * @description Fetches the Spotify track playing right now plus the most recently played tracks, without duplicates. Cached for two minutes. Returns null without credentials or when Spotify is unreachable.
 * @example
 * const listening = await getListening(7);
 */
export async function getListening(limit: number): Promise<Listening | null> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 120, expire: 86400 });
  cacheTag("spotify:listening");

  return edgeCached(`spotify-listening-${limit}`, 60, () => loadListening(limit));
}
