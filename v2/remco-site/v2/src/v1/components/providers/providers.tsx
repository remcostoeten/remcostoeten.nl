"use client";

import { LazyMotion } from "motion/react";
import type { ReactNode } from "react";
import { StaggerProvider } from "@/v1/components/ui/stagger-system";

type Props = {
  children: ReactNode;
};

function loadMotionFeatures() {
  return import("motion/react").then((module) => module.domMax);
}

export function AppProviders({ children }: Props) {
  return (
    <LazyMotion features={loadMotionFeatures}>
      <StaggerProvider
        config={{
          baseDelay: 80,
          initialDelay: 0,
          strategy: "mount-order",
        }}
      >
        {children}
      </StaggerProvider>
    </LazyMotion>
  );
}
