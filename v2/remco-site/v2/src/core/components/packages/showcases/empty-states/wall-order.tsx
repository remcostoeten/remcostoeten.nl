"use client";

import { useLayoutEffect, useState } from "react";
import { wallEntries, type DemoEntry } from "./entries";

type Order = {
  entries: readonly DemoEntry[];
  pinned: boolean;
};

const styleId = "wall-order";
const featuredIndex = 3;

export const featuredId = "photos";
export const openParam = "component";
export const wideQuery = "(min-width: 40rem)";

function pinFeatured(entries: readonly DemoEntry[]) {
  const others = entries.filter((entry) => entry.id !== featuredId);
  const featured = entries.filter((entry) => entry.id === featuredId);
  return others.toSpliced(featuredIndex, 0, ...featured);
}

const fixedOrder = pinFeatured(wallEntries);

function startsPinned() {
  const id = new URLSearchParams(location.search).get(openParam) ?? featuredId;
  return id === featuredId && matchMedia(wideQuery).matches;
}

function displacedIndex(entries: readonly DemoEntry[], openingId: string | null) {
  const next = featuredIndex + 1;
  return entries[next].id === openingId ? next + 1 : next;
}

function releaseFeatured(entries: readonly DemoEntry[], openingId: string | null) {
  const index = displacedIndex(entries, openingId);
  return [
    ...entries.slice(0, featuredIndex),
    ...entries.slice(featuredIndex + 1, index),
    entries[featuredIndex],
    ...entries.slice(index + 1),
    entries[index],
  ];
}

const orderScript = `(() => {
  const ids = ${JSON.stringify(wallEntries.filter((entry) => entry.id !== featuredId).map((entry) => entry.id))}
    .map((id) => [Math.random(), id])
    .sort((a, b) => a[0] - b[0])
    .map((pair) => pair[1]);
  ids.splice(${featuredIndex}, 0, "${featuredId}");
  const id = new URLSearchParams(location.search).get("${openParam}") ?? "${featuredId}";
  const keep = id === "${featuredId}" && matchMedia("${wideQuery}").matches;
  const style = document.createElement("style");
  style.id = "${styleId}";
  style.dataset.ids = ids.join(" ");
  style.textContent =
    ids.map((id, index) => "#" + id + ",[data-wall-row=" + id + "]{order:" + index + "}").join("") +
    (keep ? "" : "[data-wall-row]{display:none}#${featuredId}{display:block}");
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
 * @description Returns the entries in a random order per visit, with the featured one fourth, and takes over the order of WallOrderScript, so tab order matches what is on screen. While pinned, the featured row is open without a tile. Releasing it puts its tile in the next row and moves only the tile that was there, to the end.
 * @example
 * const { entries, ready, pinned, displaced, release } = useWallOrder();
 */
export function useWallOrder() {
  const [order, setOrder] = useState<Order | null>(null);

  useLayoutEffect(() => {
    if (order) document.getElementById(styleId)?.remove();
    else setOrder({ entries: orderFromScript() ?? shuffled(), pinned: startsPinned() });
  }, [order]);

  const { entries, pinned } = order ?? { entries: fixedOrder, pinned: true };

  function displaced(openingId: string | null) {
    return entries[displacedIndex(entries, openingId)].id;
  }

  function release(openingId: string | null) {
    setOrder({ entries: releaseFeatured(entries, openingId), pinned: false });
  }

  return { entries, ready: order !== null, pinned, displaced, release };
}
