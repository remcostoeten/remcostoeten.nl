import type { SpotifyTrack } from "@/v1/features/spotify/client";

export type SpotifyPlaybackState = {
  track: SpotifyTrack | null;
  progress: number;
  duration: number;
  isPlaying: boolean;
  percentage: number;
  formattedProgress: string;
  formattedDuration: string;
};

const idle: SpotifyPlaybackState = {
  track: null,
  progress: 0,
  duration: 0,
  isPlaying: false,
  percentage: 0,
  formattedProgress: "0:00",
  formattedDuration: "0:00",
};

/**
 * @name useSpotifyPlayback
 * @description Reports the playback state for the old homepage. The v1 view has no live Spotify connection, so it always reports that nothing is playing and the feed falls back to the last played track.
 * @example
 * const playback = useSpotifyPlayback(inView)
 */
export function useSpotifyPlayback(_enabled: boolean): SpotifyPlaybackState {
  return idle;
}
