"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
} from "react";
import { useInView } from "@/core/hooks/use-in-view";
import { useReducedMotion } from "@/core/hooks/use-reduced-motion";
import { contributionDays, contributionLevel, formatContributionDay } from "./contributions";

type Props = {
  label: string;
  weeks: number;
  months: ReactNode;
  legend: ReactNode;
};

const moves: Record<string, number> = {
  ArrowLeft: -7,
  ArrowRight: 7,
  ArrowUp: -1,
  ArrowDown: 1,
  Home: -Infinity,
  End: Infinity,
};

export function ContributionCard({ label, weeks, months, legend }: Props) {
  const cardRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const tipRef = useRef<HTMLSpanElement>(null);
  const activeRef = useRef(-1);
  const [announcement, setAnnouncement] = useState("");
  const inView = useInView(gridRef, { threshold: 0.4, once: true });
  const reduced = useReducedMotion();

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || grid.childElementCount > 0) return;
    const fragment = document.createDocumentFragment();
    for (const count of contributionDays) {
      const cell = document.createElement("i");
      cell.dataset.l = String(contributionLevel(count));
      fragment.append(cell);
    }
    grid.append(fragment);
  }, []);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid || grid.hasAttribute("data-shown")) return;
    if (reduced) {
      grid.setAttribute("data-shown", "");
      return;
    }
    if (!inView) return;
    for (const cell of grid.children) {
      if (cell instanceof HTMLElement)
        cell.style.setProperty("--d", `${Math.round(Math.random() ** 1.6 * 900)}ms`);
    }
    grid.setAttribute("data-shown", "");
  }, [inView, reduced]);

  function cells() {
    return gridRef.current ? [...gridRef.current.children] : [];
  }

  function showTip(target: number) {
    const all = cells();
    const card = cardRef.current;
    const tip = tipRef.current;
    if (!card || !tip || all.length === 0) return "";
    const index = Math.max(0, Math.min(all.length - 1, target));
    all[activeRef.current]?.removeAttribute("data-on");
    activeRef.current = index;
    const cell = all[index];
    cell.setAttribute("data-on", "");
    const count = contributionDays[index];
    const date = formatContributionDay(index);
    const amount = document.createElement("b");
    amount.textContent = count ? String(count) : "No";
    tip.replaceChildren(amount, ` contribution${count === 1 ? "" : "s"} · ${date}`);
    const cellRect = cell.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const half = tip.offsetWidth / 2;
    const x = Math.max(
      half + 4,
      Math.min(cardRect.width - half - 4, cellRect.left - cardRect.left + cellRect.width / 2),
    );
    tip.style.left = `${x}px`;
    tip.style.top = `${cellRect.top - cardRect.top}px`;
    tip.setAttribute("data-show", "");
    return `${count || "No"} contributions on ${date}`;
  }

  function hideTip() {
    cells()[activeRef.current]?.removeAttribute("data-on");
    tipRef.current?.removeAttribute("data-show");
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!(event.target instanceof Element)) return;
    const cell = event.target.closest("i");
    const index = cell ? cells().indexOf(cell) : -1;
    if (index >= 0 && index !== activeRef.current) showTip(index);
  }

  function onPointerLeave() {
    hideTip();
    activeRef.current = -1;
  }

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (!(event.key in moves)) return;
    event.preventDefault();
    const step = moves[event.key];
    const last = cells().length - 1;
    const target = step === -Infinity ? 0 : step === Infinity ? last : activeRef.current + step;
    setAnnouncement(showTip(target));
  }

  return (
    <div ref={cardRef} className="ps-card-in ac-card">
      {months}
      <div
        ref={gridRef}
        className="ac-grid"
        tabIndex={0}
        role="img"
        aria-label={label}
        style={{ gridTemplateColumns: `repeat(${weeks}, 1fr)`, aspectRatio: `${weeks} / 7` }}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        onFocus={() =>
          setAnnouncement(showTip(activeRef.current < 0 ? cells().length - 1 : activeRef.current))
        }
        onBlur={hideTip}
        onKeyDown={onKeyDown}
      />
      <span ref={tipRef} className="ac-tip" aria-hidden="true" />
      {legend}
      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
    </div>
  );
}
