"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/core/components/packages/cn";
import { closeDelay, HoverCard, openDelay } from "./hover-card";
import type { SymbolDoc } from "./symbol-docs";

type Props = {
  href: string;
  doc: SymbolDoc;
  children: React.ReactNode;
};

/**
 * @name TermLink
 * @description External link that explains its word in a hover card, on pointer hover and on keyboard focus.
 * @example
 * <TermLink doc={terms.zed} href="https://zed.dev">Zed</TermLink>
 */
export function TermLink({ href, doc, children }: Props) {
  const id = useId();
  const timerRef = useRef(0);
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  function schedule(next: HTMLElement | null) {
    clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setAnchor(next), next ? openDelay : closeDelay);
  }

  function close() {
    clearTimeout(timerRef.current);
    setAnchor(null);
  }

  return (
    <>
      <a
        aria-describedby={id}
        className={cn(
          "-mx-0.5 rounded-[3px] px-0.5 text-foreground underline decoration-foreground/60 decoration-dotted decoration-2 underline-offset-4 outline-none transition-colors duration-150 ease-out hover:decoration-foreground focus-visible:decoration-foreground",
          anchor && "bg-foreground/12",
        )}
        href={href}
        onBlur={close}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) setAnchor(event.currentTarget);
        }}
        onKeyDown={(event) => {
          if (event.key !== "Escape" || !anchor) return;
          event.stopPropagation();
          close();
        }}
        onPointerEnter={(event) => {
          if (event.pointerType !== "touch") schedule(event.currentTarget);
        }}
        onPointerLeave={() => schedule(null)}
        rel="noopener"
        target="_blank"
      >
        {children}
      </a>
      <HoverCard anchor={anchor} doc={doc} id={id} onClose={close} role="tooltip" />
    </>
  );
}
