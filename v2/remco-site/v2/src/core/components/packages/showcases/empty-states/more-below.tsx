"use client";

import { useEffect, useState } from "react";
import { cn } from "@/core/components/packages/cn";

type Props = {
  gridRef: React.RefObject<HTMLDivElement | null>;
  openId: string | null;
};

const revealedPx = 160;

function tilesBelow(grid: HTMLElement) {
  const row = grid.querySelector<HTMLElement>(':scope > [data-state="open"]');
  if (!row) return [];
  return [...grid.querySelectorAll<HTMLElement>(":scope > [id]")]
    .filter((tile) => tile.offsetTop > row.offsetTop)
    .toSorted((a, b) => a.offsetTop - b.offsetTop);
}

export function MoreBelow({ gridRef, openId }: Props) {
  const [count, setCount] = useState(0);
  const [hidden, setHidden] = useState(true);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || !openId) {
      setHidden(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        const edge = entry.rootBounds?.bottom ?? innerHeight;
        setHidden(entry.isIntersecting || entry.boundingClientRect.top < edge);
      },
      { rootMargin: `0px 0px -${revealedPx}px` },
    );
    const resize = new ResizeObserver(() => {
      const tiles = tilesBelow(grid);
      observer.disconnect();
      if (tiles.length === 0) {
        setHidden(true);
        return;
      }
      setCount(tiles.length);
      observer.observe(tiles[0]);
    });
    resize.observe(grid);
    return () => {
      resize.disconnect();
      observer.disconnect();
    };
  }, [gridRef, openId]);

  function showNext() {
    if (gridRef.current)
      tilesBelow(gridRef.current)[0]?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  return (
    <div className="pointer-events-none sticky bottom-0 z-10 h-0" inert={hidden}>
      <button
        className={cn(
          "pointer-events-auto absolute right-2 bottom-1.5 flex h-8 cursor-pointer items-center gap-2 rounded-sm bg-[color-mix(in_srgb,var(--foreground)_14%,var(--color-page-bg))] px-3 font-mono text-[11px] text-foreground outline-none transition-[background-color,opacity,translate] duration-200 ease-out hover:bg-[color-mix(in_srgb,var(--foreground)_22%,var(--color-page-bg))] focus-visible:bg-[color-mix(in_srgb,var(--foreground)_22%,var(--color-page-bg))]",
          hidden && "pointer-events-none translate-y-2 opacity-0",
        )}
        onClick={showNext}
        type="button"
      >
        {count} more below
        <span aria-hidden="true">↓</span>
      </button>
    </div>
  );
}
