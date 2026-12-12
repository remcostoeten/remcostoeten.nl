"use client";

import { useLayoutEffect, useState } from "react";
import { wallEntries, type DemoEntry } from "./entries";

const styleId = "wall-order";
const featuredIndex = 2;

export const featuredId = "photos";
export const openParam = "component";
export const wideQuery = "(min-width: 40rem)";

function pinFeatured(entries: readonly DemoEntry[]) {
  const others = entries.filter((entry) => entry.id !== featuredId);
  const featured = entries.filter((entry) => entry.id === featuredId);
  return others.toSpliced(featuredIndex, 0, ...featured);
}

const fixedOrder = pinFeatured(wallEntries);

const orderScript = `(() => {
  const ids = ${JSON.stringify(wallEntries.filter((entry) => entry.id !== featuredId).map((entry) => entry.id))}
    .map((id) => [Math.random(), id])
    .sort((a, b) => a[0] - b[0])
    .map((pair) => pair[1]);
  ids.splice(${featuredIndex}, 0, "${featuredId}");
  const keep = matchMedia("${wideQuery}").matches && !new URLSearchParams(location.search).has("${openParam}");
  const style = document.createElement("style");
  style.id = "${styleId}";
  style.dataset.ids = ids.join(" ");
  style.textContent =
    ids.map((id, index) => "#" + id + ",[data-wall-row=" + id + "]{order:" + index + "}").join("") +
    (keep ? "" : "[data-wall-row]{display:none}");
  document.head.append(style);
})()`;

function shuffled() {
  return pinFeatured(
    wallEntries
      .map((entry) => ({ entry, rank: Math.random() }))
      .sort((a, b) => a.rank - b.rank)
      .map(({ entry }) => entry),
  );
}

function orderFromScript() {
  const ids = document.getElementById(styleId)?.dataset.ids?.split(" ");
  if (!ids) return null;
  return wallEntries.toSorted((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
}

/**
 * @name WallOrderScript
 * @description Shuffles the server-rendered tiles with CSS before the first paint, so a full page load never shows the fixed order. Hides the featured row on phones and for links to another state.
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
 * @description Returns the entries in a random order per visit, with the featured one in the first row, and takes over the order of WallOrderScript, so tab order matches what is on screen.
 * @example
 * const { entries, ready } = useWallOrder();
 */
export function useWallOrder() {
  const [order, setOrder] = useState<readonly DemoEntry[] | null>(null);

  useLayoutEffect(() => {
    if (order) document.getElementById(styleId)?.remove();
    else setOrder(orderFromScript() ?? shuffled());
  }, [order]);

  return { entries: order ?? fixedOrder, ready: order !== null };
}
