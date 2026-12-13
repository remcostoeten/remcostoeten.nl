"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/core/components/packages/cn";
import { playWhileVisible } from "./tile-motion";

type Props = {
  id: string;
  name: string;
  hoverPlays: boolean;
  children: React.ReactNode;
  order?: number;
  hidden: boolean;
  more: boolean;
  peek: boolean;
  onOpen: () => void;
  onWarm: (pressed: boolean) => void;
  onWarmCancel: () => void;
};

export function WallTile({
  id,
  name,
  hoverPlays,
  children,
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
      data-icon-trigger={hoverPlays ? "" : undefined}
      data-more={more ? "" : undefined}
      id={id}
      inert={peek}
      style={{ order }}
    >
      <section
        aria-hidden="true"
        className="flex h-40 items-center justify-center overflow-hidden text-foreground"
        ref={ref}
      >
        {children}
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
        {name}
        <span aria-hidden="true" className="font-mono text-[11px]">
          +
        </span>
      </button>
    </div>
  );
}
