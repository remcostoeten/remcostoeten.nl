"use client";

import { useEffect } from "react";

const SPEED = 900;
const FAST = 2;

function isEditable(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
}

function directionOf(event: KeyboardEvent) {
  if (event.code === "KeyJ") return 1;
  if (event.code === "KeyK") return -1;
  return 0;
}

export function VimScroll() {
  useEffect(() => {
    let direction = 0;
    let fast = false;
    let frame = 0;
    let last = 0;

    function step(now: number) {
      const elapsed = Math.min(now - last, 50);
      last = now;
      const distance = (SPEED * (fast ? FAST : 1) * elapsed) / 1000;
      window.scrollBy({ top: direction * distance, behavior: "instant" });
      frame = requestAnimationFrame(step);
    }

    function stop() {
      direction = 0;
      cancelAnimationFrame(frame);
      frame = 0;
    }

    function onKeyDown(event: KeyboardEvent) {
      fast = event.shiftKey;
      const next = directionOf(event);
      if (!next || event.ctrlKey || event.metaKey || event.altKey) return;
      if (isEditable(event.target)) return;
      event.preventDefault();
      direction = next;
      if (frame) return;
      last = performance.now();
      window.scrollBy({ top: direction * 40 * (fast ? FAST : 1), behavior: "instant" });
      frame = requestAnimationFrame(step);
    }

    function onKeyUp(event: KeyboardEvent) {
      fast = event.shiftKey;
      if (directionOf(event) === direction) stop();
    }

    addEventListener("keydown", onKeyDown);
    addEventListener("keyup", onKeyUp);
    addEventListener("blur", stop);

    return () => {
      stop();
      removeEventListener("keydown", onKeyDown);
      removeEventListener("keyup", onKeyUp);
      removeEventListener("blur", stop);
    };
  }, []);

  return null;
}
