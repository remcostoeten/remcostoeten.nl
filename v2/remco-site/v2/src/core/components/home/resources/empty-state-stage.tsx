"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { EmptyState as EmptyStateView } from "@/core/components/packages/empty-state/empty-state";
import { useInView } from "@/core/hooks/use-in-view";
import { firstEmptyState } from "./first-empty-state";
import type { EmptyState, EmptyStateName } from "./types";

const easeOut = "cubic-bezier(0.23, 1, 0.32, 1)";
const artSelector = "section > div > div:first-child";

let statesRequest: Promise<readonly EmptyState[]> | null = null;

function loadStates() {
  statesRequest ??= import("./empty-states").then((module) => module.emptyStates);
  return statesRequest;
}

function stateLabel(index: number, name: EmptyStateName) {
  return `state ${String(index + 1).padStart(2, "0")} · ${name}`;
}

function loop(node: Element, frames: Keyframe[], options: KeyframeAnimationOptions) {
  return node.animate(frames, { iterations: Infinity, easing: "ease-in-out", ...options });
}

function liven(node: HTMLElement, name: EmptyStateName) {
  if (name === "organizations") {
    node.querySelectorAll<SVGPathElement>("section div > svg path").forEach((path, index) => {
      path.setAttribute("pathLength", "1");
      path.style.strokeDasharray = "1";
      loop(
        path,
        [
          { strokeDashoffset: 1, offset: 0 },
          { strokeDashoffset: 0, offset: 0.35 },
          { strokeDashoffset: 0, offset: 0.85 },
          { strokeDashoffset: -1, offset: 1 },
        ],
        { duration: 3600, delay: 400 + index * 90 },
      );
    });
    const card = [...node.querySelectorAll("svg > g")].at(-1);
    if (card)
      loop(
        card,
        [{ filter: "brightness(1)" }, { filter: "brightness(1.6)" }, { filter: "brightness(1)" }],
        {
          duration: 3600,
          delay: 500,
        },
      );
  }
}

function decorate(node: HTMLElement, name: EmptyStateName) {
  const section = node.querySelector("section");
  if (section) section.dataset.loop = "spread";
  node
    .querySelector(artSelector)
    ?.firstElementChild?.animate(
      [
        { transform: "perspective(500px) rotateX(6deg) rotateY(-9deg)" },
        { transform: "perspective(500px) rotateX(-4deg) rotateY(9deg)" },
      ],
      { duration: 5200, easing: "ease-in-out", iterations: Infinity, direction: "alternate" },
    );
  liven(node, name);
}

function enter(node: HTMLElement) {
  const art = node.querySelector(artSelector);
  const text = node.querySelector("section > div > div:nth-child(2)");
  const parts = [
    art,
    ...(text ? text.children : []),
    ...node.querySelectorAll("section > div > div:nth-child(n+3)"),
  ].filter((part) => part !== null);
  parts.forEach((part, index) =>
    part.animate(
      index === 0
        ? [
            { opacity: 0, transform: "scale(0.9) translateY(8px)", filter: "blur(4px)" },
            { opacity: 1, transform: "none", filter: "blur(0)" },
          ]
        : [
            { opacity: 0, transform: "translateY(6px)", filter: "blur(2px)" },
            { opacity: 1, transform: "none", filter: "blur(0)" },
          ],
      {
        duration: index === 0 ? 520 : 380,
        delay: index === 0 ? 0 : 120 + index * 70,
        easing: easeOut,
        fill: "backwards",
      },
    ),
  );
}

export function EmptyStateStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const indexRef = useRef(0);
  const decoratedRef = useRef(false);
  const inView = useInView(stageRef, { threshold: 0.2 });
  const [index, setIndex] = useState(0);
  const [state, setState] = useState<EmptyState>(firstEmptyState);

  useEffect(() => {
    const node = viewRef.current;
    if (!node || !inView) return;
    void loadStates();

    if (decoratedRef.current)
      node.getAnimations({ subtree: true }).forEach((animation) => animation.play());
    else {
      decorate(node, firstEmptyState.name);
      decoratedRef.current = true;
    }

    async function next() {
      if (!node) return;
      await node.animate(
        [
          { opacity: 1, transform: "none", filter: "blur(0)" },
          { opacity: 0, transform: "translateY(-4px)", filter: "blur(2px)" },
        ],
        { duration: 150, easing: easeOut, fill: "forwards" },
      ).finished;
      const states = await loadStates();
      indexRef.current = (indexRef.current + 1) % states.length;
      const upcoming = states[indexRef.current];
      flushSync(() => {
        setIndex(indexRef.current);
        setState(upcoming);
      });
      decorate(node, upcoming.name);
      node.getAnimations().forEach((animation) => animation.cancel());
      enter(node);
    }

    const timer = setInterval(() => void next(), 4200);
    return () => {
      clearInterval(timer);
      node.getAnimations({ subtree: true }).forEach((animation) => animation.pause());
    };
  }, [inView]);

  return (
    <div ref={stageRef} className="rs-stage" data-live={inView ? "" : undefined} aria-hidden="true">
      <span className="rs-tag">{stateLabel(index, state.name)}</span>
      {"markup" in state ? (
        <div
          ref={viewRef}
          className="es"
          inert
          dangerouslySetInnerHTML={{ __html: state.markup }}
        />
      ) : (
        <div ref={viewRef} className="es" inert>
          <EmptyStateView
            key={state.name}
            data-custom=""
            title={state.title}
            description={state.description}
            illustration={<state.Illustration />}
            headingLevel="h3"
            theme="dark"
            loop={inView}
          />
        </div>
      )}
    </div>
  );
}
