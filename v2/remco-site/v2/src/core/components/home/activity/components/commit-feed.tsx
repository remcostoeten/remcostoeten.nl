"use client";

import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent } from "react";
import { useInView } from "@/core/hooks/use-in-view";
import { useReducedMotion } from "@/core/hooks/use-reduced-motion";
import type { PublicCommit } from "@/types/semantics";

type Props = {
  commits: readonly PublicCommit[];
};

const easeOut = "cubic-bezier(0.23, 1, 0.32, 1)";
const dayFormat = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  timeZone: "UTC",
});

export function CommitFeed({ commits }: Props) {
  const feedRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [held, setHeld] = useState(false);
  const inView = useInView(feedRef, { threshold: 0.2 });
  const reduced = useReducedMotion();
  const { repo, message, date, url } = commits[index];

  function step(direction: number, animate: boolean) {
    setIndex((current) => (current + direction + commits.length) % commits.length);
    if (!animate || reduced) return;
    textRef.current?.animate(
      [
        { opacity: 0, transform: `translateY(${direction * 6}px)` },
        { opacity: 1, transform: "none" },
      ],
      { duration: 260, easing: easeOut },
    );
  }

  useEffect(() => {
    if (reduced || !inView || held) return;
    const timer = setInterval(() => step(1, true), 5000);
    return () => clearInterval(timer);
  }, [inView, held, reduced]);

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, direction: number) {
    if (!event.repeat || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    step(direction, false);
  }

  function onBlur(event: FocusEvent<HTMLDivElement>) {
    if (event.relatedTarget instanceof Node && feedRef.current?.contains(event.relatedTarget))
      return;
    setHeld(false);
  }

  return (
    <div
      ref={feedRef}
      className="ac-feed"
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={onBlur}
    >
      <span className="ac-glyph" aria-hidden="true">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="3" />
          <path d="M3 12h6M15 12h6" />
        </svg>
      </span>
      <div ref={textRef} className="ac-text" aria-live={held ? "polite" : "off"}>
        <span className="ac-where">
          Pushed to <b>{repo}</b> · {dayFormat.format(new Date(date))}
        </span>
        <a className="ac-msg" href={url} rel="noopener" target="_blank" title={message}>
          {message}
        </a>
      </div>
      <div className="ac-pager">
        <button
          type="button"
          aria-label="Previous commit"
          onClick={() => step(-1, true)}
          onKeyDown={(event) => onKeyDown(event, -1)}
        >
          <svg
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M7.5 2.5 4 6l3.5 3.5" />
          </svg>
        </button>
        <span>
          {index + 1} / {commits.length}
        </span>
        <button
          type="button"
          aria-label="Next commit"
          onClick={() => step(1, true)}
          onKeyDown={(event) => onKeyDown(event, 1)}
        >
          <svg
            viewBox="0 0 12 12"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4.5 2.5 8 6 4.5 9.5" />
          </svg>
        </button>
      </div>
    </div>
  );
}
