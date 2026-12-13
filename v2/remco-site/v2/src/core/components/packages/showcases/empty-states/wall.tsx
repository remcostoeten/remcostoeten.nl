"use client";

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { cn } from "@/core/components/packages/cn";
import { EmptyStatesHeader } from "./empty-states-header";
import { wallEntries } from "./entries";
import type { Framework } from "./framework";
import { FrameworkSwitch } from "./framework-switch";
import { InstallCommand } from "./install-command";
import { useWarmTile } from "./use-warm-tile";
import { playWall, snapshotWall, type WallSnapshot } from "./row-motion";
import { MoreBelow } from "./more-below";
import { WallDetail } from "./wall-detail";
import {
  featuredId,
  openParam,
  previewSide,
  tileLimit,
  useWallOrder,
  WallOrderScript,
} from "./wall-order";
import { WallRow, type RowState } from "./wall-row";
import { WallSteps } from "./wall-steps";
import { WallTile } from "./wall-tile";

type Props = {
  installs: Record<Framework, string>;
};

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
}

function writeParam(id: string | null) {
  const url = new URL(location.href);
  if (id) url.searchParams.set(openParam, id);
  else url.searchParams.delete(openParam);
  history.replaceState(null, "", url);
}

export function EmptyStatesWall({ installs }: Props) {
  const gridRef = useRef<HTMLDivElement>(null);
  const snapshotRef = useRef<WallSnapshot | null>(null);
  const refocusRef = useRef<string | null>(null);
  const [touched, setTouched] = useState(false);
  const [editing, setEditing] = useState(false);
  const { warmId, warm, cancel, cool } = useWarmTile();
  const { entries, tiles, opened, closing, ready, expanded, columns, move, toggleAll, forget } =
    useWallOrder();
  const moreRef = useRef<HTMLButtonElement>(null);
  const openId = opened?.id ?? null;
  const openEntry = wallEntries.find((entry) => entry.id === openId);

  function rowState(id: string): RowState | null {
    if (openId === id) return "open";
    if (closing.some((panel) => panel.id === id)) return "closed";
    return warmId === id ? "warm" : null;
  }

  function open(id: string | null) {
    const next = move(id);
    const below = (next.opened ?? next.closing.at(-1))?.below;
    const grid = gridRef.current;
    const anchor = below ? document.getElementById(below) : null;
    if (grid && anchor) snapshotRef.current = snapshotWall(grid, anchor);
    if (grid?.contains(document.activeElement))
      refocusRef.current = id ? `[data-wall-row="${id}"] [data-close]` : `#${openId} > button`;
    writeParam(id);
    setTouched(true);
  }

  function showAll() {
    if (flushSync(toggleAll)) writeParam(null);
    if (expanded) moreRef.current?.scrollIntoView({ behavior: "instant", block: "center" });
    else
      document
        .querySelector<HTMLElement>(`#${tiles[tileLimit]} > button`)
        ?.focus({ preventScroll: true });
  }

  useLayoutEffect(() => {
    const snapshot = snapshotRef.current;
    const refocus = refocusRef.current;
    snapshotRef.current = null;
    refocusRef.current = null;
    if (!snapshot || !gridRef.current) return;
    playWall(gridRef.current, snapshot, (id) => {
      forget(id);
      cool(id);
    });
    if (refocus)
      gridRef.current.querySelector<HTMLElement>(refocus)?.focus({ preventScroll: true });
  }, [openId]);

  useEffect(() => {
    if (ready && opened && new URLSearchParams(location.search).has(openParam))
      document.getElementById(opened.below)?.scrollIntoView();
  }, [ready]);

  useEffect(() => {
    if (!openId) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (event.target instanceof HTMLElement && isTyping(event.target)) event.target.blur();
        else open(null);
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey || isTyping(event.target)) return;
      if (event.key.toLowerCase() === "e") setEditing((current) => !current);
    }
    addEventListener("keydown", onKeyDown);
    return () => removeEventListener("keydown", onKeyDown);
  }, [opened]);

  return (
    <div className="pk">
      <WallOrderScript />
      <EmptyStatesHeader>
        <FrameworkSwitch
          search={openEntry && openEntry.id !== featuredId ? `?${openParam}=${openEntry.id}` : ""}
        />
      </EmptyStatesHeader>
      <InstallCommand commands={installs} />
      <div className="overflow-x-clip [overflow-anchor:none]">
        <WallSteps />
        <div
          className="relative -mr-px grid grid-flow-dense grid-cols-2 sm:grid-cols-3"
          ref={gridRef}
        >
          {entries.map((entry) => {
            const state = rowState(entry.id);
            const isOpen = state === "open";
            const place = tiles.indexOf(entry.id);
            const more = ready && !isOpen && place >= tileLimit;
            const peek = more && !expanded && place < tileLimit + columns;
            const panel = isOpen ? opened : closing.find(({ id }) => id === entry.id);
            return (
              <Fragment key={entry.id}>
                <WallTile
                  entry={entry}
                  hidden={isOpen || (more && !expanded && !peek)}
                  more={more}
                  peek={peek}
                  onOpen={() => open(entry.id)}
                  onWarm={(pressed) => {
                    if (!state) warm(entry, pressed);
                  }}
                  onWarmCancel={cancel}
                  order={ready && !isOpen ? tiles.indexOf(entry.id) * 2 : undefined}
                />
                {state ? (
                  <WallRow
                    below={panel?.below}
                    id={entry.id}
                    order={ready && isOpen ? opened?.order : undefined}
                    state={state}
                  >
                    <WallDetail
                      editing={editing}
                      entry={entry}
                      onClose={() => open(null)}
                      onEditingChange={setEditing}
                      side={panel?.side ?? previewSide(tiles.indexOf(entry.id))}
                      still={!touched}
                    />
                  </WallRow>
                ) : null}
              </Fragment>
            );
          })}
        </div>
        <button
          aria-expanded={expanded}
          className={cn(
            "group/more relative flex h-16 w-full cursor-pointer items-center justify-center font-mono text-xs text-foreground outline-none",
            !expanded && "-mt-16 after:absolute after:inset-x-0 after:-top-28 after:bottom-0",
          )}
          onClick={showAll}
          ref={moreRef}
          type="button"
        >
          <span className="flex h-9 items-center gap-2.5 rounded-sm bg-[color-mix(in_srgb,var(--foreground)_14%,var(--color-page-bg))] px-4 transition-[background-color,scale] duration-200 ease-out group-hover/more:bg-[color-mix(in_srgb,var(--foreground)_22%,var(--color-page-bg))] group-focus-visible/more:bg-[color-mix(in_srgb,var(--foreground)_22%,var(--color-page-bg))] group-active/more:scale-[0.97]">
            {expanded ? "Show less" : `View ${tiles.length - tileLimit} more`}
            <span aria-hidden="true">{expanded ? "↑" : "↓"}</span>
          </span>
        </button>
        <MoreBelow gridRef={gridRef} openId={openId} />
      </div>
    </div>
  );
}
