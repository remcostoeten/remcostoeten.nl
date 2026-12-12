"use client";

import { useSelectedLayoutSegment } from "next/navigation";
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from "react";
import { EmptyStatesHeader } from "./empty-states-header";
import { wallEntries } from "./entries";
import type { Framework } from "./framework";
import { FrameworkSwitch } from "./framework-switch";
import { InstallCommand } from "./install-command";
import { useWarmTile } from "./use-warm-tile";
import { playWall, snapshotWall, type WallSnapshot } from "./row-motion";
import { WallDetail } from "./wall-detail";
import { useWallOrder, WallOrderScript } from "./wall-order";
import { WallRow, type RowState } from "./wall-row";
import { WallTile } from "./wall-tile";

type Props = {
  installs: Record<Framework, string>;
};

const stateParam = "component";
const columns = 3;

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
}

function previewSide(index: number) {
  const column = index % columns;
  if (column === 0) return "left";
  if (column === columns - 1) return "right";
  return Math.floor(index / columns) % 2 === 0 ? "left" : "right";
}

function entryFromUrl() {
  const id = new URLSearchParams(location.search).get(stateParam);
  return wallEntries.find((entry) => entry.id === id)?.id ?? null;
}

export function EmptyStatesWall({ installs }: Props) {
  const framework = useSelectedLayoutSegment() === "gpui-empty-states" ? "gpui" : "react";
  const gridRef = useRef<HTMLDivElement>(null);
  const snapshotRef = useRef<WallSnapshot | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [mounted, setMounted] = useState<readonly string[]>([]);
  const [editing, setEditing] = useState(false);
  const { warmId, warm, cancel, cool } = useWarmTile();
  const { entries, ready } = useWallOrder();
  const openEntry = wallEntries.find((entry) => entry.id === openId);

  function rowState(id: string): RowState | null {
    if (openId === id) return "open";
    if (mounted.includes(id)) return "closed";
    return warmId === id ? "warm" : null;
  }

  function show(id: string | null) {
    setOpenId(id);
    if (id) setMounted((ids) => (ids.includes(id) ? ids : [...ids, id]));
  }

  function open(id: string | null) {
    const grid = gridRef.current;
    const anchor = grid?.querySelector<HTMLElement>(`#${id ?? openId}`);
    if (grid && anchor) snapshotRef.current = snapshotWall(grid, anchor);
    const url = new URL(location.href);
    if (id) url.searchParams.set(stateParam, id);
    else url.searchParams.delete(stateParam);
    history.replaceState(null, "", url);
    show(id);
  }

  function toggle(id: string) {
    open(openId === id ? null : id);
  }

  useLayoutEffect(() => {
    const snapshot = snapshotRef.current;
    snapshotRef.current = null;
    if (!snapshot || !gridRef.current) return;
    playWall(gridRef.current, snapshot, (id) => {
      setMounted((ids) => ids.filter((mountedId) => mountedId !== id));
      cool(id);
    });
  }, [openId]);

  useEffect(() => {
    if (!gridRef.current) return;
    const [family] = getComputedStyle(gridRef.current).getPropertyValue("--font-geist").split(",");
    document.fonts.load(`600 16px ${family}`).catch(() => {});
  }, []);

  useEffect(() => {
    if (!ready) return;
    const id = entryFromUrl();
    if (!id) return;
    show(id);
    document.getElementById(id)?.scrollIntoView();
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
  }, [openId]);

  return (
    <div className="pk">
      <WallOrderScript />
      <EmptyStatesHeader framework={framework}>
        <FrameworkSwitch
          framework={framework}
          search={openEntry ? `?${stateParam}=${openEntry.id}` : ""}
        />
      </EmptyStatesHeader>
      <InstallCommand command={installs[framework]} key={framework} />
      <div className="overflow-x-clip [overflow-anchor:none]">
        <div
          className="relative -mr-px grid grid-flow-dense grid-cols-2 sm:grid-cols-3"
          ref={gridRef}
        >
          {entries.map((entry, index) => {
            const state = rowState(entry.id);
            return (
              <Fragment key={entry.id}>
                <WallTile
                  entry={entry}
                  onToggle={() => toggle(entry.id)}
                  onWarm={(pressed) => {
                    if (!state) warm(entry, pressed);
                  }}
                  onWarmCancel={cancel}
                  open={state === "open"}
                />
                {state ? (
                  <WallRow id={entry.id} state={state}>
                    <WallDetail
                      editing={editing}
                      entry={entry}
                      framework={framework}
                      onClose={() => open(null)}
                      onEditingChange={setEditing}
                      side={previewSide(index)}
                    />
                  </WallRow>
                ) : null}
              </Fragment>
            );
          })}
        </div>
      </div>
    </div>
  );
}
