"use client";

import NumberFlow, { type Format } from "@number-flow/react";
import {
  useCallback,
  useEffect,
  useReducer,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import { useReducedMotion } from "@/core/hooks/use-reduced-motion";
import {
  days,
  feedEntries,
  initialTotals,
  kpis,
  onlineCount,
  type Kpi,
  type SeriesKey,
} from "./analytics-data";
import { AnalyticsFrame } from "./analytics-frame";
import { FeedEvent } from "./feed-event";

const FEED_INTERVAL_MS = 2600;
const COUNT_START_MS = 250;
const COUNT_STAGGER_MS = 120;
const IN_VIEW_RATIO = 0.35;
const percentFormat: Format = {
  style: "percent",
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
};

type FeedItem = {
  index: number;
  leaving: boolean;
};

type LiveState = {
  count: number;
  totals: Readonly<Record<SeriesKey, number>>;
  feed: readonly FeedItem[];
};

type LiveAction = { type: "push" } | { type: "exit"; index: number };

type Props = {
  url: string;
};

const initialLive: LiveState = {
  count: 1,
  totals: initialTotals,
  feed: [{ index: 0, leaving: false }],
};

function liveReducer(state: LiveState, action: LiveAction): LiveState {
  if (action.type === "exit") {
    return { ...state, feed: state.feed.filter((item) => item.index !== action.index) };
  }
  const index = state.count;
  const [kind] = feedEntries[index % feedEntries.length];
  const totals = { ...state.totals };
  if (kind === "pageview") totals.views += 1;
  if (kind === "session") {
    totals.sessions += 1;
    totals.visitors += 1;
  }
  return {
    count: index + 1,
    totals,
    feed: [...state.feed.map((item) => ({ ...item, leaving: true })), { index, leaving: false }],
  };
}

function clampDay(day: number) {
  return Math.max(0, Math.min(days - 1, day));
}

export function AnalyticsWidget({ url }: Props) {
  const still = useReducedMotion();
  const rootRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<SeriesKey>("visitors");
  const [hoverDay, setHoverDay] = useState(-1);
  const [hovering, setHovering] = useState(false);
  const [inView, setInView] = useState(false);
  const [live, setLive] = useState(false);
  const [shown, setShown] = useState<ReadonlySet<SeriesKey>>(() => new Set());
  const [state, dispatch] = useReducer(liveReducer, initialLive);
  const handleExit = useCallback((index: number) => dispatch({ type: "exit", index }), []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          setLive(false);
          return;
        }
        if (entry.intersectionRatio < IN_VIEW_RATIO) return;
        setInView(true);
        setLive(true);
      },
      { threshold: [0, IN_VIEW_RATIO] },
    );
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!live) {
      setShown(new Set());
      return;
    }
    const timers = kpis.map((kpi, index) =>
      setTimeout(
        () => setShown((previous) => new Set(previous).add(kpi.key)),
        COUNT_START_MS + index * COUNT_STAGGER_MS,
      ),
    );
    const feed = still
      ? undefined
      : setInterval(() => dispatch({ type: "push" }), FEED_INTERVAL_MS);
    return () => {
      timers.forEach((timer) => clearTimeout(timer));
      clearInterval(feed);
    };
  }, [live, still]);

  function renderKpiValue(kpi: Kpi) {
    const value = still || shown.has(kpi.key) ? state.totals[kpi.key] : 0;
    return (
      <NumberFlow
        format={kpi.key === "bounce" ? percentFormat : undefined}
        locales="en"
        value={value}
      />
    );
  }

  function showAt(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    setHoverDay(clampDay(Math.round(((event.clientX - rect.left) / rect.width) * (days - 1))));
    setHovering(true);
  }

  function hide() {
    setHovering(false);
  }

  function step(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const delta = event.key === "ArrowLeft" ? -1 : 1;
    setHoverDay((day) => clampDay((hovering && day >= 0 ? day : days - 1) + delta));
    setHovering(true);
  }

  return (
    <AnalyticsFrame
      active={active}
      chartHandlers={{ onPointerMove: showAt, onPointerLeave: hide, onBlur: hide, onKeyDown: step }}
      feed={state.feed.map((item) => (
        <FeedEvent
          animate={item.index > 0}
          index={item.index}
          key={item.index}
          leaving={item.leaving}
          onExit={handleExit}
        />
      ))}
      hoverDay={hoverDay}
      hovering={hovering}
      inView={inView}
      online={<NumberFlow locales="en" value={onlineCount(state.count)} />}
      onSelect={setActive}
      renderKpiValue={renderKpiValue}
      rootRef={rootRef}
      url={url}
    />
  );
}
