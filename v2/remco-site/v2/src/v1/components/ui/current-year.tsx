"use client";

import { useCurrentYear } from "@/v1/hooks/use-current-year";

type Props = {
  className?: string;
};

export function CurrentYear({ className }: Props) {
  const year = useCurrentYear();

  return (
    <time dateTime={`${year}`} className={className}>
      {year}
    </time>
  );
}
