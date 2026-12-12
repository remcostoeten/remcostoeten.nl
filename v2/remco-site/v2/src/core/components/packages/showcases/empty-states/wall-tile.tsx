"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/core/components/packages/cn";
import type { DemoEntry } from "./entries";
import { playWhileVisible } from "./tile-motion";

type Props = {
  entry: DemoEntry;
  open: boolean;
  onToggle: () => void;
  onWarm: (pressed: boolean) => void;
  onWarmCancel: () => void;
};

const illustrationTokens =
  "[--es-background:var(--color-page-bg)] [--es-border:var(--border)] [--es-foreground:var(--foreground)] [--es-muted:var(--muted-foreground)] [--es-surface:var(--color-page-bg)]";

export function WallTile({ entry, open, onToggle, onWarm, onWarmCancel }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => playWhileVisible(ref.current), []);

  return (
    <div
      className="relative min-w-0 border-r border-b border-(--color-border-subtle)"
      id={entry.id}
    >
      <section
        aria-hidden="true"
        className={cn(
          "flex h-40 items-center justify-center overflow-hidden text-foreground",
          illustrationTokens,
        )}
        ref={ref}
      >
        <div
          className={cn(
            "shrink-0 scale-70 transition-[opacity,translate,visibility] duration-300 ease-(--ease-out-quint)",
            open && "invisible translate-y-10 opacity-0",
          )}
        >
          {entry.illustration(entry.defaults.variant)}
        </div>
      </section>
      <button
        aria-expanded={open}
        className={cn(
          "flex w-full cursor-pointer items-baseline justify-between px-4 pb-3 text-left text-xs outline-none transition-colors duration-150 ease-out after:absolute after:inset-0",
          open
            ? "text-foreground"
            : "text-muted-foreground hover:text-foreground focus-visible:text-foreground",
        )}
        onClick={onToggle}
        onFocus={() => onWarm(false)}
        onPointerDown={() => onWarm(true)}
        onPointerEnter={() => onWarm(false)}
        onPointerLeave={onWarmCancel}
        type="button"
      >
        {entry.name}
        <span aria-hidden="true" className="font-mono text-[11px]">
          {open ? "−" : "+"}
        </span>
      </button>
    </div>
  );
}
