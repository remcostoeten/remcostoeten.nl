"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/core/hooks/use-reduced-motion";

const MARK_STEP = 128;
const RAIL_EASE = "cubic-bezier(0.23, 1, 0.32, 1)";
const RAILS_QUERY = "(min-width: 776px)";

function pad(value: number, length = 2) {
  return String(Math.max(0, Math.round(value))).padStart(length, "0");
}

function blip(rail: HTMLElement, top: number, width: number, delay: number) {
  const line = document.createElement("i");
  line.className = "ps-blip";
  line.style.top = `${top}px`;
  line.style.width = `${width}px`;
  rail.appendChild(line);
  line
    .animate(
      [
        { transform: "scaleX(0)", opacity: 1 },
        { transform: "scaleX(1)", opacity: 1, offset: 0.35 },
        { transform: "scaleX(1)", opacity: 0 },
      ],
      { duration: 1400, delay, easing: RAIL_EASE, fill: "backwards" },
    )
    .finished.then(
      () => line.remove(),
      () => line.remove(),
    );
  const mark = [...rail.querySelectorAll<HTMLElement>("span")].find(
    (node) => Math.abs(Number.parseFloat(node.style.top) - top) < 1,
  );
  if (!mark) return;
  setTimeout(() => mark.setAttribute("data-hot", ""), delay);
  setTimeout(() => mark.removeAttribute("data-hot"), delay + 900);
}

function observeReveals(root: HTMLElement) {
  const reveal = new IntersectionObserver(
    (entries) => {
      let order = 0;
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const node = entry.target;
        if (node instanceof HTMLElement)
          node.style.setProperty("--reveal-delay", `${order++ * 60}ms`);
        node.setAttribute("data-shown", "");
        reveal.unobserve(node);
      }
    },
    { threshold: 0.15 },
  );

  function scan(scope: Element) {
    if (scope.matches("[data-reveal]:not([data-shown])")) reveal.observe(scope);
    for (const node of scope.querySelectorAll("[data-reveal]:not([data-shown])")) {
      reveal.observe(node);
    }
  }

  scan(root);
  const mutations = new MutationObserver((records) => {
    for (const record of records) {
      for (const node of record.addedNodes) if (node instanceof Element) scan(node);
    }
  });
  mutations.observe(root, { childList: true, subtree: true });

  return () => {
    reveal.disconnect();
    mutations.disconnect();
  };
}

export function ShellChrome() {
  const railLeftRef = useRef<HTMLDivElement>(null);
  const railRightRef = useRef<HTMLDivElement>(null);
  const cursorRef = useRef<HTMLDivElement>(null);
  const cursorYRef = useRef<HTMLElement>(null);
  const cursorXRef = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const column = railLeftRef.current?.parentElement;
    const left = railLeftRef.current;
    const right = railRightRef.current;
    if (!column || !left || !right) return;

    let marks = -1;

    function layoutRails() {
      if (!column || !left || !right) return;
      const next = Math.max(0, Math.floor((column.offsetHeight - 33) / MARK_STEP));
      if (next === marks) return;
      marks = next;
      let markup = "";
      for (let i = 1; i <= marks; i++) {
        markup += `<span style="top:${i * MARK_STEP}px">${pad(i * MARK_STEP, 4)}</span>`;
      }
      left.innerHTML = markup;
      right.innerHTML = markup;
    }

    const resize = new ResizeObserver(layoutRails);
    resize.observe(column);
    const stopReveals = observeReveals(column);

    let pointer: { x: number; y: number } | null = null;
    let pointerFrame = 0;

    function paintPointer() {
      pointerFrame = 0;
      const cursor = cursorRef.current;
      if (!column || !cursor) return;
      const rect = column.getBoundingClientRect();
      const y = pointer ? pointer.y - rect.top : -1;
      if (!pointer || y < 0 || y > rect.height) {
        cursor.removeAttribute("data-on");
        return;
      }
      const x = pointer.x - rect.left;
      cursor.setAttribute("data-on", "");
      cursor.style.transform = `translateY(${Math.round(y)}px)`;
      if (cursorYRef.current) cursorYRef.current.textContent = `y ${pad(y, 4)}`;
      if (cursorXRef.current) {
        cursorXRef.current.textContent = x < 0 || x > rect.width ? "x out" : `x ${pad(x, 3)}`;
      }
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType !== "mouse") return;
      pointer = { x: event.clientX, y: event.clientY };
      pointerFrame ||= requestAnimationFrame(paintPointer);
    }

    function onPointerLeave() {
      pointer = null;
      pointerFrame ||= requestAnimationFrame(paintPointer);
    }

    function onScroll() {
      if (pointer) pointerFrame ||= requestAnimationFrame(paintPointer);
    }

    addEventListener("pointermove", onPointerMove, { passive: true });
    addEventListener("scroll", onScroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave);

    return () => {
      resize.disconnect();
      stopReveals();
      cancelAnimationFrame(pointerFrame);
      removeEventListener("pointermove", onPointerMove);
      removeEventListener("scroll", onScroll);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
    };
  }, []);

  useEffect(() => {
    const left = railLeftRef.current;
    const right = railRightRef.current;
    const column = left?.parentElement;
    if (reduced || !column || !left || !right) return;
    const rails = [left, right];
    const wide = matchMedia(RAILS_QUERY);
    let timer = 0;

    function pulse() {
      if (!column) return;
      const box = column.getBoundingClientRect();
      const from = Math.max(0, -box.top + 60);
      const to = Math.min(column.offsetHeight, innerHeight - box.top - 60);
      if (to > from) {
        const kind = Math.random();
        const top = Math.round((from + Math.random() * (to - from)) / 8) * 8;
        const side = rails[Math.random() < 0.5 ? 0 : 1];
        if (kind < 0.5) blip(side, top, top % MARK_STEP === 0 ? 48 : 12 + Math.random() * 28, 0);
        else if (kind < 0.8) for (const rail of rails) blip(rail, top, 32, 0);
        else for (let i = 0; i < 4; i++) blip(side, top + i * 8, 10 + Math.random() * 30, i * 70);
      }
      timer = window.setTimeout(pulse, 1400 + Math.random() * 2600);
    }

    function sync() {
      clearTimeout(timer);
      timer = 0;
      if (!document.hidden && wide.matches) timer = window.setTimeout(pulse, 1200);
    }

    sync();
    document.addEventListener("visibilitychange", sync);
    wide.addEventListener("change", sync);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", sync);
      wide.removeEventListener("change", sync);
    };
  }, [reduced]);

  return (
    <>
      <div aria-hidden="true" className="ps-rail ps-rail-l" ref={railLeftRef} />
      <div aria-hidden="true" className="ps-rail ps-rail-r" ref={railRightRef} />
      <div aria-hidden="true" className="ps-cursor" ref={cursorRef}>
        <i>
          <b ref={cursorYRef}>y 0000</b>
        </i>
        <i>
          <b ref={cursorXRef}>x 000</b>
        </i>
      </div>
    </>
  );
}
