"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Sidebar } from "./sidebar";
import type { ResourceConfig, ResourceEntry } from "./types";

type Props<Entry extends ResourceEntry> = {
  config: ResourceConfig;
  entries: readonly Entry[];
  renderIcon?: (entry: Entry) => ReactNode;
  gridNav?: boolean;
  children: (entry: Entry, notify: (message: string) => void) => ReactNode;
};

const componentParam = "component";

export function ResourceShowcase<Entry extends ResourceEntry>({
  config,
  entries,
  renderIcon,
  gridNav,
  children,
}: Props<Entry>) {
  const [notice, setNotice] = useState("");
  const [selectedId, setSelectedId] = useState(config.defaultId);
  const entry =
    entries.find((item) => item.id === selectedId) ??
    entries.find((item) => item.id === config.defaultId) ??
    entries[0];

  useEffect(() => {
    function syncFromUrl() {
      const id = new URLSearchParams(window.location.search).get(componentParam);
      setSelectedId(entries.some((item) => item.id === id) && id ? id : config.defaultId);
    }
    syncFromUrl();
    window.addEventListener("popstate", syncFromUrl);
    return () => window.removeEventListener("popstate", syncFromUrl);
  }, [entries, config.defaultId]);

  useEffect(() => {
    if (!notice) return;
    const timeout = setTimeout(() => setNotice(""), 2600);
    return () => clearTimeout(timeout);
  }, [notice]);

  function select(id: string) {
    const url = new URL(window.location.href);
    url.searchParams.set(componentParam, id);
    url.hash = "component";
    window.history.pushState(null, "", url);
    setSelectedId(id);
    document.getElementById("component")?.scrollIntoView();
  }

  return (
    <section className="ps-sec pk text-foreground" data-shown="" id="components">
      <header className="ps-head">
        <h2>Components</h2>
        <span className="ps-meta" aria-live="polite">
          {notice || `${entries.length} ${config.countLabel}`}
        </span>
      </header>
      <div
        className={`grid max-[900px]:block ${
          gridNav
            ? "grid-cols-[300px_minmax(0,1fr)] max-[1100px]:grid-cols-[260px_minmax(0,1fr)]"
            : "grid-cols-[228px_minmax(0,1fr)] max-[1100px]:grid-cols-[200px_minmax(0,1fr)]"
        }`}
      >
        <Sidebar
          config={config}
          entries={entries}
          selectedId={entry.id}
          onSelect={select}
          renderIcon={renderIcon}
          grid={gridNav}
        />
        <div className="w-full min-w-0">{children(entry, setNotice)}</div>
      </div>
    </section>
  );
}
