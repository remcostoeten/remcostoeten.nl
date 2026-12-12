"use client";

import { useEffect, useRef, type ComponentProps } from "react";

type Props = Omit<ComponentProps<"section">, "ref">;

const STAGGER_MS = 60;

let observer: IntersectionObserver | null = null;

function revealObserver() {
  observer ??= new IntersectionObserver(
    (entries, current) => {
      entries
        .filter((entry) => entry.isIntersecting)
        .forEach(({ target }, order) => {
          if (target instanceof HTMLElement)
            target.style.setProperty("--reveal-delay", `${order * STAGGER_MS}ms`);
          target.setAttribute("data-shown", "");
          current.unobserve(target);
        });
    },
    { rootMargin: "0px 0px -10% 0px" },
  );
  return observer;
}

/**
 * @name RevealSection
 * @description Section that fades in once it scrolls into view. It marks itself only after it has
 * hydrated, so streamed sections never differ from the server markup.
 *
 * @example
 * <RevealSection className="ps-sec" id="projects">...</RevealSection>
 */
export function RevealSection(props: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const reveal = revealObserver();
    reveal.observe(node);
    return () => reveal.unobserve(node);
  }, []);

  return <section {...props} data-reveal ref={ref} />;
}
