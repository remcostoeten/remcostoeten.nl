"use client";

import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
};

function openSlice(target: EventTarget) {
  if (!(target instanceof Element)) return;
  const slice = target.closest("[data-slice]");
  if (!slice || slice.hasAttribute("data-open")) return;
  for (const sibling of slice.parentElement?.children ?? []) sibling.removeAttribute("data-open");
  slice.setAttribute("data-open", "");
}

export function SliceGroup({ children }: Props) {
  return (
    <div
      className="mb-6 flex h-[254px] gap-2 max-sm:h-auto max-sm:flex-col"
      onClick={(event) => openSlice(event.target)}
      onFocus={(event) => openSlice(event.target)}
      onPointerOver={(event) => {
        if (event.pointerType === "mouse") openSlice(event.target);
      }}
    >
      {children}
    </div>
  );
}
