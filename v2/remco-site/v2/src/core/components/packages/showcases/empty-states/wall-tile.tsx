"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/core/components/packages/cn";
import type { DemoEntry } from "./entries";
import { playWhileVisible } from "./tile-motion";

type Props = {
  entry: DemoEntry;
  order?: number;
  hidden: boolean;
  more: boolean;
  peek: boolean;
  onOpen: () => void;
  onWarm: (pressed: boolean) => void;
  onWarmCancel: () => void;
};

const illustrationTokens =
  "[--es-background:var(--color-page-bg)] [--es-border:var(--border)] [--es-foreground:var(--foreground)] [--es-muted:var(--muted-foreground)] [--es-surface:var(--color-page-bg)]";

export function WallTile({
  entry,
  order,
  hidden,
  more,
  peek,
  onOpen,
  onWarm,
  onWarmCancel,
}: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => playWhileVisible(ref.current), []);

  return (
    <div
      className={cn(
        "relative min-w-0 border-r border-b border-(--color-border-subtle)",
        more && "transition-opacity duration-300 ease-out starting:opacity-0",
        peek && "h-44 overflow-hidden border-b-0 mask-b-from-10% mask-b-to-75%",
        hidden && "hidden",
      )}
      data-more={more ? "" : undefined}
      id={entry.id}
      inert={peek}
      style={{ order }}
    >
      <section
        aria-hidden="true"
        className={cn(
          "flex h-40 items-center justify-center overflow-hidden text-foreground",
          illustrationTokens,
        )}
        ref={ref}
      >
        <div className="shrink-0 scale-70">{entry.illustration(entry.defaults.variant)}</div>
      </section>
      <button
        aria-expanded={false}
        className="flex w-full cursor-pointer items-baseline justify-between px-4 pb-3 text-left text-xs text-muted-foreground outline-none transition-colors duration-150 ease-out after:absolute after:inset-0 hover:text-foreground focus-visible:text-foreground"
        onClick={onOpen}
        onFocus={() => onWarm(false)}
        onPointerDown={() => onWarm(true)}
        onPointerEnter={() => onWarm(false)}
        onPointerLeave={onWarmCancel}
        type="button"
      >
        {entry.name}
        <span aria-hidden="true" className="font-mono text-[11px]">
          +
        </span>
      </button>
    </div>
  );
}
