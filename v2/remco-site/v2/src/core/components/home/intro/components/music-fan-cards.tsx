"use client";

import Image from "next/image";
import { fanStyle } from "../utils/fan-style";
import { musicFanPlacements } from "../data/intro-data";
import type { Track } from "@/types/semantics";

type Props = {
  tracks: readonly Track[];
};

export function MusicFanCards({ tracks }: Props) {
  return tracks.map((track, index) => (
    <span
      className="fan-card bg-(--color-card-bg)"
      key={track.image + track.name}
      style={fanStyle(musicFanPlacements[index], { width: 64, height: 64 })}
    >
      <Image
        alt=""
        className="size-full object-cover"
        height={64}
        loading="lazy"
        sizes="64px"
        src={track.image}
        width={64}
      />
    </span>
  ));
}
