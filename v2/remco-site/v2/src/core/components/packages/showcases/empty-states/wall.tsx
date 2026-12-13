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
import { MoreBelow } from "./more-below";
import { WallDetail } from "./wall-detail";
import { featuredId, openParam, useWallOrder, WallOrderScript, wideQuery } from "./wall-order";
import { WallRow, type RowState } from "./wall-row";
import { WallSteps } from "./wall-steps";
import { WallTile } from "./wall-tile";

type Props = {
  installs: Record<Framework, string>;
};

const columns = 3;
const lastOfFirstRow = columns - 1;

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
  const id = new URLSearchParams(location.search).get(openParam);
  return wallEntries.find((entry) => entry.id === id)?.id ?? null;
}

export function EmptyStatesWall({ installs }: Props) {
  const framework = useSelectedLayoutSegment() === "gpui-empty-states" ? "gpui" : "react";
  const gridRef = useRef<HTMLDivElement>(null);
  const snapshotRef = useRef<WallSnapshot | null>(null);
  const [openId, setOpenId] = useState<string | null>(featuredId);
  const [mounted, setMounted] = useState<readonly string[]>([featuredId]);
  const [touched, setTouched] = useState(false);
  const [editing, setEditing] = useState(false);
  const { warmId, warm, cancel, cool } = useWarmTile();
  const [leaving, setLeaving] = useState(false);
  const { entries, ready, pinned, displaced, release } = useWallOrder();
  const leadId = entries[lastOfFirstRow].id;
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
    const anchor = grid?.querySelector<HTMLElement>(`#${id ?? (pinned ? leadId : openId)}`);
    const swap = pinned ? { from: displaced(id), to: featuredId } : null;
    if (grid && anchor) snapshotRef.current = snapshotWall(grid, anchor, swap);
    if (pinned) {
      release(id);
      setLeaving(true);
    } else if (id === featuredId) setLeaving(false);
    const url = new URL(location.href);
    if (id) url.searchParams.set(openParam, id);
    else url.searchParams.delete(openParam);
    history.replaceState(null, "", url);
    setTouched(true);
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
      if (id === featuredId) setLeaving(false);
      cool(id);
    });
  }, [openId]);

  useEffect(() => {
    if (!gridRef.current) return;
    const [family] = getComputedStyle(gridRef.current).getPropertyValue("--font-geist").split(",");
    document.fonts.load(`600 16px ${family}`).catch(() => {});
  }, []);

  useLayoutEffect(() => {
    if (ready) return;
    const id = entryFromUrl() ?? (matchMedia(wideQuery).matches ? featuredId : null);
    setOpenId(id);
    setMounted(id ? [id] : []);
  }, [ready]);

  useEffect(() => {
    const id = ready && entryFromUrl();
    if (id) document.getElementById(id)?.scrollIntoView();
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
          search={openEntry && openEntry.id !== featuredId ? `?${openParam}=${openEntry.id}` : ""}
        />
      </EmptyStatesHeader>
      <InstallCommand command={installs[framework]} framework={framework} key={framework} />
      <div className="overflow-x-clip [overflow-anchor:none]">
        <WallSteps />
        <div
          className="relative -mr-px grid grid-flow-dense grid-cols-2 sm:grid-cols-3"
          ref={gridRef}
        >
          {entries.map((entry, index) => {
            const state = rowState(entry.id);
            const highlighted = entry.id === featuredId && (pinned || leaving);
            return (
              <Fragment key={entry.id}>
                <WallTile
                  entry={entry}
                  hidden={highlighted && pinned}
                  onToggle={() => toggle(entry.id)}
                  onWarm={(pressed) => {
                    if (!state) warm(entry, pressed);
                  }}
                  onWarmCancel={cancel}
                  open={state === "open" && !highlighted}
                />
                {state ? (
                  <WallRow below={highlighted ? leadId : entry.id} id={entry.id} state={state}>
                    <WallDetail
                      editing={editing}
                      entry={entry}
                      framework={framework}
                      onClose={() => open(null)}
                      onEditingChange={setEditing}
                      side={highlighted ? "right" : previewSide(index)}
                      still={!touched}
                    />
                  </WallRow>
                ) : null}
              </Fragment>
            );
          })}
        </div>
        <MoreBelow gridRef={gridRef} openId={openId} />
      </div>
    </div>
  );
}
