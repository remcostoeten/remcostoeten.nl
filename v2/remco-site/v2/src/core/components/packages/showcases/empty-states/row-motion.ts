import { easeOut } from "@/core/components/packages/empty-state/illustration-motion";
import { holdLoops } from "./tile-motion";

const openMs = 350;
const closeMs = 250;
const holdMs = 520;

type Edges = { top: number; bottom: number };

type Swap = { from: string; to: string };

export type WallSnapshot = {
  anchor: HTMLElement;
  edges: Map<HTMLElement, Edges>;
  revealed: Map<HTMLElement, number>;
  arriving: HTMLElement | null;
};

let running: Animation[] = [];

function edgesOf(element: HTMLElement): Edges {
  const { top, bottom } = element.getBoundingClientRect();
  return { top, bottom };
}

function rowsIn(grid: HTMLElement) {
  return [...grid.querySelectorAll<HTMLElement>(":scope > [data-wall-row]")];
}

function ownerOf(row: HTMLElement) {
  return document.getElementById(row.dataset.below ?? "");
}

function movers(grid: HTMLElement) {
  const found = [...grid.querySelectorAll<HTMLElement>(":scope > [id]")];
  for (let node = grid; node.parentElement && node !== document.body; node = node.parentElement) {
    for (const sibling of node.parentElement.children) {
      if (sibling !== node && sibling instanceof HTMLElement) found.push(sibling);
    }
  }
  return found;
}

function crossesScreen(before: Edges, after: Edges) {
  return Math.max(before.bottom, after.bottom) > 0 && Math.min(before.top, after.top) < innerHeight;
}

function slide(element: Element, from: number, to: number, duration: number) {
  const animation = element.animate([{ translate: `0 ${from}px` }, { translate: `0 ${to}px` }], {
    duration,
    easing: easeOut,
    fill: to === 0 ? "none" : "forwards",
  });
  running.push(animation);
  return animation;
}

/**
 * @name snapshotWall
 * @description Records where everything on the page is on screen, before a row of the wall opens or closes. With a swap, one tile takes over the place of another. Call it right before the state change and pass the result to playWall.
 * @example
 * snapshotRef.current = snapshotWall(grid, tile, null);
 */
export function snapshotWall(
  grid: HTMLElement,
  anchor: HTMLElement,
  swap: Swap | null,
): WallSnapshot {
  const edges = new Map(movers(grid).map((element) => [element, edgesOf(element)]));
  const leaving = swap && document.getElementById(swap.from);
  const arriving = swap && document.getElementById(swap.to);
  const place = leaving && edges.get(leaving);
  if (leaving && arriving && place) {
    edges.set(arriving, place);
    edges.delete(leaving);
  }
  return {
    anchor,
    edges,
    arriving,
    revealed: new Map(
      rowsIn(grid).map((row) => {
        if (row.dataset.state === "warm") return [row, 0];
        const clip = row.firstElementChild;
        const bottom = clip?.getBoundingClientRect().bottom ?? 0;
        return [row, bottom - row.getBoundingClientRect().top];
      }),
    ),
  };
}

/**
 * @name playWall
 * @description Slides the page from a snapshot to its new layout with transforms only, so opening a row costs one layout instead of one per frame. Keeps the anchor tile at the same spot on screen.
 * @example
 * playWall(grid, snapshot, (id) => unmount(id));
 */
export function playWall(
  grid: HTMLElement,
  { anchor, edges, revealed, arriving }: WallSnapshot,
  onClosed: (id: string) => void,
) {
  for (const animation of running) animation.cancel();
  running = [];
  holdLoops(holdMs);
  if (arriving)
    running.push(arriving.animate({ opacity: [0, 1] }, { duration: openMs, easing: easeOut }));

  const rows = rowsIn(grid).filter((row) => row.dataset.state !== "warm");
  for (const row of rows) {
    const owner = ownerOf(row);
    row.style.top = row.inert && owner ? `${owner.offsetTop + owner.offsetHeight}px` : "";
  }

  const shift = edgesOf(anchor).top - (edges.get(anchor)?.top ?? 0);
  if (Math.abs(shift) >= 1) scrollBy({ top: shift, behavior: "instant" });

  const duration = rows.some((row) => !row.inert) ? openMs : closeMs;
  const heights = rows.map((row) => row.offsetHeight);
  const moves = [...edges].map(([element, before]) => {
    const after = edgesOf(element);
    return {
      element,
      delta: before.top - after.top,
      visible: crossesScreen(before, after),
    };
  });
  const deltas = new Map(moves.map(({ element, delta }) => [element, delta]));

  for (const { element, delta, visible } of moves) {
    if (visible && Math.abs(delta) >= 0.5) slide(element, delta, 0, duration);
  }

  for (const [index, row] of rows.entries()) {
    const clip = row.firstElementChild;
    const content = clip?.firstElementChild;
    const owner = ownerOf(row);
    if (!clip || !content) continue;
    const height = heights[index];
    const from = height - (revealed.get(row) ?? 0);
    const to = row.inert ? height : 0;
    const delta = (owner && deltas.get(owner)) ?? 0;
    if (Math.abs(delta) >= 0.5) slide(row, delta, 0, duration);
    slide(content, from, to, duration);
    const reveal = slide(clip, -from, -to, duration);
    if (row.inert) {
      reveal.finished.then(
        () => onClosed(row.dataset.wallRow ?? ""),
        () => {},
      );
    }
  }
}
