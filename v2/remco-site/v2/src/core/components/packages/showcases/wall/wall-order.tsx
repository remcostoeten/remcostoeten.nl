"use client";

import { memo, useEffect, useLayoutEffect, useState } from "react";

export type WallEntry = {
  id: string;
  name: string;
};

export type Panel = {
  id: string;
  row: number;
  home: number;
  side: "left" | "right";
  below: string;
  order: number;
};

type Props = {
  entries: readonly WallEntry[];
  featuredId: string;
};

type Wall = {
  tiles: readonly string[];
  opened: Panel | null;
  closing: readonly Panel[];
};

const styleId = "wall-order";
const featuredIndex = 3;
const wideColumns = 3;

export const tileLimit = 12;
export const initialTileCount = tileLimit + wideColumns;

export const openParam = "component";
export const wideQuery = "(min-width: 40rem)";

function pinFeatured<Entry extends WallEntry>(entries: readonly Entry[], featuredId: string) {
  const others = entries.filter((entry) => entry.id !== featuredId);
  const featured = entries.filter((entry) => entry.id === featuredId);
  return others.toSpliced(featuredIndex, 0, ...featured);
}

function columnCount() {
  return matchMedia(wideQuery).matches ? wideColumns : 2;
}

function rowEnd(row: number, columns: number) {
  return (row + 1) * columns - 1;
}

/**
 * @name previewSide
 * @description Picks the side of the panel that shows the preview, so it opens under the tile that was clicked.
 * @example
 * const side = previewSide(tiles.indexOf(entry.id));
 */
export function previewSide(index: number) {
  const column = index % wideColumns;
  if (column === 0) return "left";
  if (column === wideColumns - 1) return "right";
  return Math.floor(index / wideColumns) % 2 === 0 ? "left" : "right";
}

function liftTile(tiles: readonly string[], id: string, columns: number) {
  const end = rowEnd(Math.floor(tiles.indexOf(id) / columns), columns);
  const rest = tiles.filter((tile) => tile !== id);
  if (end >= rest.length) return rest;
  return rest.slice(0, -1).toSpliced(end, 0, rest[rest.length - 1]);
}

function returnTile(tiles: readonly string[], { id, home }: Panel, columns: number) {
  const end = rowEnd(Math.floor(home / columns), columns);
  if (end >= tiles.length) return tiles.toSpliced(home, 0, id);
  return [...tiles.toSpliced(end, 1).toSpliced(home, 0, id), tiles[end]];
}

function stayingTile(
  before: readonly string[],
  after: readonly string[],
  row: number,
  columns: number,
) {
  const start = row * columns;
  const was = before.slice(start, start + columns);
  const now = after.slice(start, start + columns);
  return now.find((id) => was.includes(id)) ?? now[0] ?? after[start - 1];
}

function rearrange({ tiles, opened, closing }: Wall, id: string | null): Wall {
  const columns = columnCount();
  const settled = opened ? returnTile(tiles, opened, columns) : tiles;
  const position = id ? tiles.indexOf(id) : -1;
  const row = Math.floor(position / columns);
  const isStandIn = Math.floor(settled.indexOf(id ?? "") / columns) !== row;
  let next = settled;
  if (id) {
    next = isStandIn ? settled.filter((tile) => tile !== id) : liftTile(settled, id, columns);
  }

  function place(panel: Panel) {
    return { ...panel, below: stayingTile(tiles, next, panel.row, columns) };
  }

  return {
    tiles: next,
    opened: id
      ? place({
          id,
          row,
          home: isStandIn ? position : settled.indexOf(id),
          side: previewSide(position),
          below: "",
          order: Math.min(rowEnd(row, columns), next.length - 1) * 2 + 1,
        })
      : null,
    closing: [...closing, ...(opened ? [opened] : [])]
      .filter((panel) => panel.id !== id)
      .map(place),
  };
}

function startingWall(entries: readonly WallEntry[], featuredId: string): Wall {
  const tiles = entries.map((entry) => entry.id).filter((id) => id !== featuredId);
  return {
    tiles,
    opened: {
      id: featuredId,
      row: 0,
      home: featuredIndex,
      side: "right",
      below: tiles[0],
      order: 5,
    },
    closing: [],
  };
}

function firstWall(entries: readonly WallEntry[], featuredId: string): Wall {
  const asked = new URLSearchParams(location.search).get(openParam);
  const id = entries.find((entry) => entry.id === asked)?.id ?? null;
  if ((id ?? featuredId) === featuredId && matchMedia(wideQuery).matches)
    return startingWall(entries, featuredId);
  const closed = { tiles: entries.map((entry) => entry.id), opened: null, closing: [] };
  return id ? rearrange(closed, id) : closed;
}

function isPastLimit(panel: Panel | null) {
  return panel !== null && panel.row * columnCount() >= tileLimit;
}

const peekStyle =
  "height:11rem;overflow:hidden;border-bottom-width:0;mask-image:linear-gradient(to bottom,#000 10%,transparent 75%)";

function orderScript(entries: readonly WallEntry[], featuredId: string) {
  const ids = entries.filter((entry) => entry.id !== featuredId).map((entry) => entry.id);
  return `(() => {
  const shuffle = (list) =>
    list
      .map((id) => [Math.random(), id])
      .sort((a, b) => a[0] - b[0])
      .map((pair) => pair[1]);
  const ids = [
    ...shuffle(${JSON.stringify(ids.slice(0, initialTileCount))}),
    ...shuffle(${JSON.stringify(ids.slice(initialTileCount))}),
  ];
  ids.splice(${featuredIndex}, 0, "${featuredId}");
  const id = new URLSearchParams(location.search).get("${openParam}") ?? "${featuredId}";
  const keep = id === "${featuredId}" && matchMedia("${wideQuery}").matches;
  const style = document.createElement("style");
  style.id = "${styleId}";
  style.dataset.ids = ids.join(" ");
  style.textContent =
    ids.map((id, index) => "#" + id + ",[data-wall-row=" + id + "]{order:" + index + "}").join("") +
    (keep ? "" : "[data-wall-row]{display:none}#${featuredId}{display:block}") +
    (ids.indexOf(id) < ${tileLimit}
      ? ids.filter((tile) => !keep || tile !== id).slice(${tileLimit}).map((tile, index) => "#" + tile + (index < (matchMedia("${wideQuery}").matches ? ${wideColumns} : 2) ? "{${peekStyle}}" : "{display:none}")).join("")
      : "");
  document.head.append(style);
})()`;
}

function shuffled<Entry extends WallEntry>(entries: readonly Entry[], featuredId: string) {
  return pinFeatured(
    entries
      .map((entry) => ({ entry, rank: Math.random() }))
      .sort((a, b) => a.rank - b.rank)
      .map(({ entry }) => entry),
    featuredId,
  );
}

function orderFromScript<Entry extends WallEntry>(entries: readonly Entry[]) {
  const ids = document.getElementById(styleId)?.dataset.ids?.split(" ");
  if (!ids) return null;
  return entries.toSorted((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
}

/**
 * @name WallOrderScript
 * @description Shuffles the initial visible/peek pool and the collapsed pool separately with CSS before the first paint, so a full page load never shows the fixed order while keeping deferred tiles off-screen until hydrated. Hides the featured row on phones and for links to another state.
 * @example
 * <WallOrderScript entries={wallEntries} featuredId="photos" />
 */
export const WallOrderScript = memo(function WallOrderScript({ entries, featuredId }: Props) {
  return (
    <script
      dangerouslySetInnerHTML={{ __html: orderScript(entries, featuredId) }}
      suppressHydrationWarning
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
    />
  );
});

/**
 * @name useWallOrder
 * @description Keeps the place of every tile on the wall. The entries are in a random order per visit and never move in the DOM, the tiles list says where each one is shown. An open entry has no tile: its neighbours close the gap and the last tile of the wall fills the end of the row, so the other rows stay as they are. Closing puts both back. Until it is expanded the wall shows the first twelve tiles, unless a link opens a later one.
 * @example
 * const { entries, tiles, opened, closing, ready, expanded, move, toggleAll, forget } = useWallOrder(wallEntries, "photos");
 */
export function useWallOrder<Entry extends WallEntry>(
  source: readonly Entry[],
  featuredId: string,
) {
  const [entries, setEntries] = useState<readonly Entry[]>(() => pinFeatured(source, featuredId));
  const [wall, setWall] = useState<Wall>(() => startingWall(source, featuredId));
  const [ready, setReady] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [columns, setColumns] = useState(wideColumns);

  useLayoutEffect(() => {
    if (ready) {
      document.getElementById(styleId)?.remove();
      return;
    }
    const order = orderFromScript(source) ?? shuffled(source, featuredId);
    setEntries(order);
    const first = firstWall(order, featuredId);
    setWall(first);
    setExpanded(isPastLimit(first.opened));
    setColumns(columnCount());
    setReady(true);
  }, [ready]);

  function move(id: string | null) {
    const next = rearrange(wall, id);
    setWall(next);
    return next;
  }

  useEffect(() => {
    const wide = matchMedia(wideQuery);
    function update() {
      setColumns(columnCount());
    }
    wide.addEventListener("change", update);
    return () => wide.removeEventListener("change", update);
  }, []);

  function toggleAll() {
    const closes = expanded && isPastLimit(wall.opened);
    if (closes) setWall({ ...rearrange(wall, null), closing: [] });
    setExpanded(!expanded);
    return closes;
  }

  function forget(id: string) {
    setWall((current) => ({
      ...current,
      closing: current.closing.filter((panel) => panel.id !== id),
    }));
  }

  return { ...wall, entries, ready, expanded, columns, move, toggleAll, forget };
}
