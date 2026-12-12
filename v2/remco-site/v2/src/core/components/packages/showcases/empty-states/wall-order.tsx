"use client";

import { useLayoutEffect, useState } from "react";
import { wallEntries, type DemoEntry } from "./entries";

const styleId = "wall-order";

const orderScript = `(() => {
  const ids = ${JSON.stringify(wallEntries.map((entry) => entry.id))}
    .map((id) => [Math.random(), id])
    .sort((a, b) => a[0] - b[0])
    .map((pair) => pair[1]);
  const style = document.createElement("style");
  style.id = "${styleId}";
  style.dataset.ids = ids.join(" ");
  style.textContent = ids.map((id, index) => "#" + id + "{order:" + index + "}").join("");
  document.head.append(style);
})()`;

function shuffled() {
  return wallEntries
    .map((entry) => ({ entry, rank: Math.random() }))
    .sort((a, b) => a.rank - b.rank)
    .map(({ entry }) => entry);
}

function orderFromScript() {
  const ids = document.getElementById(styleId)?.dataset.ids?.split(" ");
  if (!ids) return null;
  return wallEntries.toSorted((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
}

/**
 * @name WallOrderScript
 * @description Shuffles the server-rendered tiles with CSS before the first paint, so a full page load never shows the fixed order.
 * @example
 * <WallOrderScript />
 */
export function WallOrderScript() {
  return (
    <script
      dangerouslySetInnerHTML={{ __html: orderScript }}
      suppressHydrationWarning
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
    />
  );
}

/**
 * @name useWallOrder
 * @description Returns the entries in a random order per visit and takes over the order of WallOrderScript, so tab order matches what is on screen.
 * @example
 * const { entries, ready } = useWallOrder();
 */
export function useWallOrder() {
  const [order, setOrder] = useState<readonly DemoEntry[] | null>(null);

  useLayoutEffect(() => {
    if (order) document.getElementById(styleId)?.remove();
    else setOrder(orderFromScript() ?? shuffled());
  }, [order]);

  return { entries: order ?? wallEntries, ready: order !== null };
}
