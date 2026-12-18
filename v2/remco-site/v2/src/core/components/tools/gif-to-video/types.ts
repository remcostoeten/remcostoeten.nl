export type VideoFormat = "mp4" | "webm";

export type VideoQuality = "small" | "balanced" | "high";

export type PersistedOptions = {
  version: 1;
  format: VideoFormat;
  quality: VideoQuality;
};
