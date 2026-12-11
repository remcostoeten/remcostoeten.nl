"use client";

import { useRef } from "react";
import { useInView } from "@/core/hooks/use-in-view";

type Props = {
  name: string;
  artist: string;
  url: string;
};

export function NowListening({ name, artist, url }: Props) {
  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref);

  return (
    <p ref={ref} className="ac-listen" data-paused={inView ? undefined : ""}>
      <span className="ac-eq" aria-hidden="true">
        <i />
        <i />
        <i />
      </span>
      <span>
        Whilst listening to{" "}
        <a href={url} target="_blank" rel="noopener">
          {name}
        </a>{" "}
        by {artist}
      </span>
    </p>
  );
}
