"use client";

import { useEffect, useState } from "react";
import { FeedRow } from "./feed-row";

const EXIT_MS = 500;

type Props = {
  index: number;
  leaving: boolean;
  animate: boolean;
  onExit: (index: number) => void;
};

export function FeedEvent({ index, leaving, animate, onExit }: Props) {
  const [entering, setEntering] = useState(animate);

  useEffect(() => {
    if (!entering) return;
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() => setEntering(false));
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [entering]);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => onExit(index), EXIT_MS);
    return () => clearTimeout(timer);
  }, [leaving, index, onExit]);

  return <FeedRow entering={entering} index={index} leaving={leaving} />;
}
