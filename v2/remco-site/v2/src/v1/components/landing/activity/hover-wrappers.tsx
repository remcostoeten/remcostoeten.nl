"use client";

import { ActivityHoverCard, GitHubActivityCard, SpotifyCard } from "./activity-hover-card";
import type { GitHubEventDetail } from "@/v1/features/github/types";
import type { SpotifyTrack } from "@/v1/features/spotify/client";
import React from "react";

type WrapperProps = {
  children: React.ReactNode;
  repository: string;
  isPrivate: boolean;
};

export function ProjectHoverWrapper({ children }: WrapperProps) {
  return <>{children}</>;
}

type HoverProps = {
  children: React.ReactNode;
  activity: GitHubEventDetail;
};

export function ActivityHoverWrapper({ children, activity }: HoverProps) {
  return (
    <ActivityHoverCard trigger={children} side="bottom" align="center">
      <GitHubActivityCard
        type={activity.type}
        title={activity.title}
        description={activity.description}
        repository={activity.repository}
        timestamp={activity.timestamp}
        url={activity.url}
      />
    </ActivityHoverCard>
  );
}

type Props = {
  children: React.ReactNode;
  track: SpotifyTrack;
  isPlaying?: boolean | null;
};

export function SpotifyHoverWrapper({ children, track, isPlaying }: Props) {
  return (
    <ActivityHoverCard trigger={children} side="bottom" align="end">
      <SpotifyCard
        name={track.name}
        artist={track.artist}
        album={track.album}
        albumArt={track.image}
        url={track.url}
        isPlaying={isPlaying}
      />
    </ActivityHoverCard>
  );
}
