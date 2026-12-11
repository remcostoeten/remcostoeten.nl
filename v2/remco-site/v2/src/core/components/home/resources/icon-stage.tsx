"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useInView } from "@/core/hooks/use-in-view";
import { useReducedMotion } from "@/core/hooks/use-reduced-motion";

const icons: readonly { name: string; body: ReactNode }[] = [
  {
    name: "bell",
    body: (
      <g className="a-bell">
        <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
        <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
      </g>
    ),
  },
  {
    name: "trash",
    body: (
      <>
        <g className="a-lid">
          <path d="M3 6h18" />
          <path d="M8 6V4h8v2" />
        </g>
        <path d="m19 6-1 14H6L5 6" />
      </>
    ),
  },
  {
    name: "copy",
    body: (
      <>
        <path d="M4 16V6a2 2 0 0 1 2-2h10" />
        <rect className="a-front" x="8" y="8" width="12" height="12" rx="2" />
      </>
    ),
  },
  {
    name: "search",
    body: (
      <g className="a-lens">
        <circle cx="11" cy="11" r="7" />
        <path d="m21 21-4.3-4.3" />
      </g>
    ),
  },
  {
    name: "heart",
    body: (
      <path
        className="a-heart"
        d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"
      />
    ),
  },
  {
    name: "send",
    body: (
      <g className="a-send">
        <path d="m22 2-7 20-4-9-9-4Z" />
        <path d="M22 2 11 13" />
      </g>
    ),
  },
  {
    name: "refresh",
    body: (
      <g className="a-spin">
        <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
        <path d="M21 3v5h-5" />
      </g>
    ),
  },
  {
    name: "check",
    body: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path className="a-tick" pathLength={1} d="m8 12 3 3 5-6" />
      </>
    ),
  },
];

export function IconStage() {
  const gridRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);
  const cellsRef = useRef<(HTMLSpanElement | null)[]>([]);
  const stopTimersRef = useRef<number[]>([]);
  const inView = useInView(gridRef, { threshold: 0.2 });
  const reduced = useReducedMotion();

  function play(index: number) {
    const cell = cellsRef.current[index];
    if (!cell) return;
    cell.removeAttribute("data-play");
    void cell.offsetWidth;
    cell.setAttribute("data-play", "");
    if (labelRef.current) labelRef.current.textContent = icons[index].name;
    clearTimeout(stopTimersRef.current[index]);
    stopTimersRef.current[index] = window.setTimeout(() => cell.removeAttribute("data-play"), 900);
  }

  function onPointerEnter(index: number) {
    if (reduced || !matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    play(index);
  }

  useEffect(() => {
    if (reduced || !inView) return;
    let index = 0;
    const timer = setInterval(() => {
      play(index);
      index = (index + 1) % icons.length;
    }, 900);
    return () => clearInterval(timer);
  }, [inView, reduced]);

  useEffect(() => {
    const timers = stopTimersRef.current;
    return () => timers.forEach((timer) => clearTimeout(timer));
  }, []);

  return (
    <div className="rs-stage" aria-hidden="true">
      <span ref={labelRef} className="rs-tag">
        {icons[0].name}
      </span>
      <div ref={gridRef} className="ai">
        {icons.map((icon, index) => (
          <span
            key={icon.name}
            ref={(node) => {
              cellsRef.current[index] = node;
            }}
            onPointerEnter={() => onPointerEnter(index)}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {icon.body}
            </svg>
          </span>
        ))}
      </div>
    </div>
  );
}
