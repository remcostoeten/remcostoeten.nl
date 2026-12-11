"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

const CARD_STAGGER_MS = 220;

const GrowContext = createContext<ReadonlyMap<string, number>>(new Map());

/**
 * @name useCardGrowDelay
 * @description Returns the stagger delay in ms once the project card with this slug has grown into view, or
 * undefined while it has not.
 * @example const delay = useCardGrowDelay("skriuw");
 */
export function useCardGrowDelay(slug: string) {
  return useContext(GrowContext).get(slug);
}

type Props = {
  children: ReactNode;
};

export function ProjectGrid({ children }: Props) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [grown, setGrown] = useState<ReadonlyMap<string, number>>(() => new Map());

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const cards = new Map<Element, HTMLElement>();
    for (const card of grid.querySelectorAll<HTMLElement>(".pj-card")) cards.set(card, card);

    const observer = new IntersectionObserver(
      (entries) => {
        let order = 0;
        const added: Array<[string, number]> = [];
        for (const entry of entries) {
          const card = cards.get(entry.target);
          if (!entry.isIntersecting || !card) continue;
          const delay = order++ * CARD_STAGGER_MS;
          card.style.setProperty("--card", `${delay}ms`);
          card.setAttribute("data-grown", "");
          observer.unobserve(card);
          if (card.dataset.card) added.push([card.dataset.card, delay]);
        }
        if (added.length) setGrown((previous) => new Map([...previous, ...added]));
      },
      { threshold: 0.35 },
    );
    for (const card of cards.values()) observer.observe(card);
    return () => observer.disconnect();
  }, []);

  return (
    <GrowContext value={grown}>
      <div className="pj-grid" ref={gridRef}>
        {children}
      </div>
    </GrowContext>
  );
}
