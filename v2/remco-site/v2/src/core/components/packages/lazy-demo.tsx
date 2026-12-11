"use client";

import { lazy, Suspense, useRef, type ReactNode } from "react";
import { useInView } from "@/core/hooks/use-in-view";

const demos = {
  "auth-drawer": lazy(() =>
    import("./demos/auth-drawer-demo").then((module) => ({ default: module.AuthDrawerDemo })),
  ),
  notifier: lazy(() =>
    import("./demos/notifier-demo").then((module) => ({ default: module.NotifierDemo })),
  ),
  "spoar-preview": lazy(() =>
    import("./list/spoar-preview").then((module) => ({ default: module.SpoarPreview })),
  ),
  "auth-drawer-preview": lazy(() =>
    import("./list/auth-drawer-preview").then((module) => ({
      default: module.AuthDrawerPreview,
    })),
  ),
  "empty-states": lazy(() =>
    import("./showcases/empty-states/showcase").then((module) => ({
      default: module.EmptyStatesShowcase,
    })),
  ),
  "animated-icons": lazy(() =>
    import("./showcases/animated-icons/showcase").then((module) => ({
      default: module.AnimatedIconsShowcase,
    })),
  ),
  gpui: lazy(() =>
    import("./showcases/gpui/showcase").then((module) => ({ default: module.GpuiShowcase })),
  ),
};

export type DemoName = keyof typeof demos;

type Props = {
  name: DemoName;
  className?: string;
  children: ReactNode;
};

export function LazyDemo({ name, className, children }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const near = useInView(ref, { rootMargin: "400px 0px", once: true });
  const Demo = demos[name];

  return (
    <div className={className} ref={ref}>
      {near ? (
        <Suspense fallback={children}>
          <Demo />
        </Suspense>
      ) : (
        children
      )}
    </div>
  );
}
