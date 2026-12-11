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
};

const RolesContext = createContext<Roles>({ open: -1, toggle: () => {} });

const markPop: Keyframe[] = [
  { scale: 0.6, rotate: "-12deg", opacity: 0.4 },
  { scale: 1, rotate: "0deg", opacity: 1 },
];

/**
 * @name useRoles
 * @description Reads which timeline role is expanded and the toggle that keeps at most one open.
 * @example const { open, toggle } = useRoles();
 */
export function useRoles() {
  return useContext(RolesContext);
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
      }),
    );
    const glows = Array.from(list.querySelectorAll<HTMLElement>("[data-rail-glow]"));
    let frame = 0;
    let active = false;

    function paint() {
      frame = 0;
      const line = innerHeight * 0.6;
      const glowTops = glows.map((glow) => glow.getBoundingClientRect().top);
      const boxes = jobs.map((job) => job.node.getBoundingClientRect());
      glows.forEach((glow, index) => {
        glow.style.maskImage = railMask(line - glowTops[index]);
      });
      jobs.forEach((job, index) => {
        const box = boxes[index];
        if (box.height === 0) return;
        const progress = Math.min(1, Math.max(0, (line - box.top) / box.height));
        job.fill?.style.setProperty("--p", progress.toFixed(3));
        const now = progress > 0 && progress < 1;
        if (now && !job.node.hasAttribute("data-now") && !still)
          job.mark?.animate(markPop, {
            duration: 560,
            easing: "cubic-bezier(0.34, 1.56, 0.64, 1)",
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

    return () => {
      observer.disconnect();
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
