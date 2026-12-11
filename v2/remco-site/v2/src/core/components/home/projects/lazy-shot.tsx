"use client";

import { lazy, Suspense, useRef, type ReactNode } from "react";
import { useInView } from "@/core/hooks/use-in-view";
import type { ProjectWidget } from "./projects-data";

const AnalyticsWidget = lazy(() =>
  import("./analytics/analytics-widget").then((module) => ({ default: module.AnalyticsWidget })),
);

const CaptureWidget = lazy(() =>
  import("./capture/capture-widget").then((module) => ({ default: module.CaptureWidget })),
);

type Props = {
  widget: ProjectWidget;
  url: string;
  children: ReactNode;
};

export function LazyShot({ widget, url, children }: Props) {
  const shotRef = useRef<HTMLDivElement>(null);
  const near = useInView(shotRef, { rootMargin: "400px 0px", once: true });

  return (
    <div className="pj-shot" ref={shotRef}>
      {near ? (
        <Suspense fallback={children}>
          {widget === "analytics" ? <AnalyticsWidget url={url} /> : <CaptureWidget />}
        </Suspense>
      ) : (
        children
      )}
    </div>
  );
}
