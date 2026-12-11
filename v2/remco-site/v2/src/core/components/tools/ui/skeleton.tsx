import type { HTMLAttributes } from "react";
import { cn } from "@/core/components/tools/shared/cn";

export function Skeleton({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-sm bg-(--color-button-bg-hover)", className)}
      {...props}
    />
  );
}
