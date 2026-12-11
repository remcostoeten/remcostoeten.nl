"use client";

import type { Format } from "@number-flow/react";
import { lazy, Suspense, useEffect, useState } from "react";
import { useReducedMotion } from "@/core/hooks/use-reduced-motion";
import { useCardGrowDelay } from "./project-grid";

const NumberFlow = lazy(() => import("@number-flow/react"));

const COUNT_START_MS = 300;
const COUNT_STAGGER_MS = 150;
const compactFormat: Format = { notation: "compact", maximumFractionDigits: 1 };
const formatters = {
  compact: new Intl.NumberFormat("en", compactFormat),
  plain: new Intl.NumberFormat("en"),
};

type Props = {
  slug: string;
  value: number;
  compact: boolean;
  order: number;
};

export function MetaNumber({ slug, value, compact, order }: Props) {
  const delay = useCardGrowDelay(slug);
  const still = useReducedMotion();
  const [shown, setShown] = useState({ value, animated: false });

  useEffect(() => {
    if (still) {
      setShown({ value, animated: false });
      return;
    }
    if (delay === undefined) {
      setShown({ value: 0, animated: false });
      return;
    }
    const timer = setTimeout(
      () => setShown({ value, animated: true }),
      delay + COUNT_START_MS + order * COUNT_STAGGER_MS,
    );
    return () => clearTimeout(timer);
  }, [delay, still, value, order]);

  const plainNumber = (
    <span className="inline-block py-[calc(round(nearest,0.125em,1px)*2)] leading-none whitespace-nowrap">
      {formatters[compact ? "compact" : "plain"].format(shown.value)}
    </span>
  );

  if (still || delay === undefined) return plainNumber;

  return (
    <Suspense fallback={plainNumber}>
      <NumberFlow
        animated={shown.animated}
        format={compact ? compactFormat : undefined}
        locales="en"
        value={shown.value}
      />
    </Suspense>
  );
}
