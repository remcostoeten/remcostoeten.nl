"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useReducedMotion } from "@/core/hooks/use-reduced-motion";

type Props = {
  initialOpen: number;
  children: ReactNode;
};

type Roles = {
  open: number;
  toggle: (index: number) => void;
};

type Painted = {
  node: HTMLElement;
  fill: HTMLElement | null;
  mark: HTMLElement | SVGElement | null;
  logo: HTMLElement | null;
};

const RolesContext = createContext<Roles>({ open: -1, toggle: () => {} });

const markPop: Keyframe[] = [
  { scale: 0.82, rotate: "-8deg", opacity: 0.5, filter: "blur(1px)" },
  { scale: 1, rotate: "0deg", opacity: 1, filter: "blur(0)" },
];

/**
 * @name useRoles
 * @description Reads which timeline role is expanded and the toggle that keeps at most one open.
 * @example const { open, toggle } = useRoles();
 */
export function useRoles() {
  return useContext(RolesContext);
}

function focusOf(box: DOMRect, line: number) {
  const reach = innerHeight * 0.45;
  const distance = Math.max(0, box.top - line, line - box.bottom);
  const t = Math.min(1, distance / reach);
  return 1 - t * t * (3 - 2 * t);
}

function railMask(offset: number) {
  return `linear-gradient(to bottom, transparent ${offset - 72}px, black ${offset}px, transparent ${offset + 72}px)`;
}

export function TimelineTrack({ initialOpen, children }: Props) {
  const ref = useRef<HTMLOListElement>(null);
  const [open, setOpen] = useState(initialOpen);
  const still = useReducedMotion();

  function toggle(index: number) {
    setOpen((current) => (current === index ? -1 : index));
  }

  useEffect(() => {
    const list = ref.current;
    if (!list) return;
    const jobs: Painted[] = Array.from(
      list.querySelectorAll<HTMLElement>(":scope > .job"),
      (node) => ({
        node,
        fill: node.querySelector<HTMLElement>(".job-fill"),
        mark: node.querySelector<SVGElement>(".job-mark"),
        logo: node.querySelector<HTMLElement>(".job-logo"),
      }),
    );
    const glows = Array.from(list.querySelectorAll<HTMLElement>("[data-rail-glow]"));
    let frame = 0;
    let active = false;

    const glowMasks = glows.map(() => "");
    const written = new Map<HTMLElement, string>();

    function write(node: HTMLElement | null, name: string, value: string) {
      if (!node || written.get(node) === `${name}:${value}`) return;
      written.set(node, `${name}:${value}`);
      node.style.setProperty(name, value);
    }

    function paint() {
      frame = 0;
      const line = innerHeight * 0.6;
      const glowBoxes = glows.map((glow) => glow.getBoundingClientRect());
      const boxes = jobs.map((job) => job.node.getBoundingClientRect());
      glows.forEach((glow, index) => {
        const box = glowBoxes[index];
        const offset = line - box.top;
        const mask =
          offset < -72 || offset > box.height + 72
            ? "linear-gradient(transparent, transparent)"
            : railMask(Math.round(offset));
        if (glowMasks[index] === mask) return;
        glowMasks[index] = mask;
        glow.style.maskImage = mask;
      });
      jobs.forEach((job, index) => {
        const box = boxes[index];
        if (box.height === 0) return;
        const progress = Math.min(1, Math.max(0, (line - box.top) / box.height));
        write(job.fill, "transform", `scaleY(${progress.toFixed(3)})`);
        const focus = focusOf(box, line);
        write(job.logo, "--f", focus.toFixed(1));
        job.logo?.toggleAttribute("data-lit", focus > 0.85);
        const now = progress > 0 && progress < 1;
        if (now && !job.node.hasAttribute("data-now") && !still)
          job.mark?.animate(markPop, {
            duration: 520,
            easing: "cubic-bezier(0.34, 1.3, 0.64, 1)",
          });
        job.node.toggleAttribute("data-now", now);
        job.node.toggleAttribute("data-done", progress >= 1);
      });
    }

    function schedule() {
      frame ||= requestAnimationFrame(paint);
    }

    function listen(on: boolean) {
      if (on === active) return;
      active = on;
      if (on) {
        addEventListener("scroll", schedule, { passive: true });
        addEventListener("resize", schedule);
      } else {
        removeEventListener("scroll", schedule);
        removeEventListener("resize", schedule);
      }
      schedule();
    }

    const observer = new IntersectionObserver(([entry]) => listen(entry.isIntersecting), {
      rootMargin: "50% 0px",
    });
    observer.observe(list);
    const live = new IntersectionObserver(([entry]) =>
      list.toggleAttribute("data-live", entry.isIntersecting),
    );
    live.observe(list);

    return () => {
      observer.disconnect();
      live.disconnect();
      listen(false);
      cancelAnimationFrame(frame);
    };
  }, [still]);

  return (
    <RolesContext value={{ open, toggle }}>
      <ol ref={ref} id="story">
        {children}
      </ol>
    </RolesContext>
  );
}
