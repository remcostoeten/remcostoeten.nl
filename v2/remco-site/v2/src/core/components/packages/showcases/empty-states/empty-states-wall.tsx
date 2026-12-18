"use client";

import { EmptyState } from "@/core/components/packages/empty-state/empty-state";
import { LensIllustration } from "@/core/components/packages/empty-state/motion-illustrations";
import { useLocalStorage } from "@/core/components/tools/hooks/use-local-storage";
import { Wall, type WallFinder } from "../wall/wall";
import { EmptyStatesHeader } from "./empty-states-header";
import { wallEntries, type DemoEntry } from "./entries";
import type { Framework } from "./framework";
import { stateFinder } from "./find-states";
import { useFramework } from "./framework-context";
import { FrameworkSwitch } from "./framework-switch";
import { WallDetail } from "./wall-detail";

type Props = {
  installs: Record<Framework, string>;
};

const explanations: Record<Framework, string> = {
  react: "Adds the component and all illustrations to components/empty-state",
  gpui: "Adds the gpui-empty-states crate to your Cargo.toml",
};

const docs = {
  react: { id: "when-to-use", label: "How to use them" },
  gpui: { id: "install", label: "Docs and FAQ" },
};

const finder: WallFinder = {
  label: `Search ${wallEntries.length} states`,
  ...stateFinder,
  noMatches: (query, clear) => (
    <EmptyState
      actions={[{ id: "clear", label: "Clear search", onClick: clear, variant: "secondary" }]}
      className="border-b border-(--color-border-subtle) [--es-background:var(--color-page-bg)]"
      description="Try the thing that can be empty, such as files, people or payments."
      headingLevel="p"
      illustration={<LensIllustration />}
      loop
      title={`No state found for “${query}”`}
    />
  ),
};

function drawTile(entry: DemoEntry) {
  return (
    <div className="shrink-0 scale-70 [--es-background:var(--color-page-bg)] [--es-border:var(--border)] [--es-foreground:var(--foreground)] [--es-muted:var(--muted-foreground)] [--es-surface:var(--color-page-bg)]">
      {entry.illustration(entry.defaults.variant)}
    </div>
  );
}

function hasNoEntrance(entry: DemoEntry) {
  return entry.defaults.animated === "off";
}

export function EmptyStatesWall({ installs }: Props) {
  const { framework } = useFramework();
  const [favorites, setFavorites] = useLocalStorage<string[]>("empty-states:favorites", []);

  const [notes, setNotes] = useLocalStorage<Record<string, string>>("empty-states:notes", {});

  function saveNote(id: string, message: string) {
    setNotes((current) => ({ ...current, [id]: message }));
  }

  function toggleFavorite(id: string) {
    setFavorites((current) =>
      current.includes(id) ? current.filter((favorite) => favorite !== id) : [...current, id],
    );
  }

  return (
    <Wall
      canWarm={hasNoEntrance}
      Detail={WallDetail}
      docs={docs[framework]}
      entries={wallEntries}
      favorites={{ ids: favorites, notes, toggle: toggleFavorite, note: saveNote }}
      featuredId="photos"
      finder={finder}
      header={(search) => (
        <EmptyStatesHeader>
          <FrameworkSwitch search={search} />
        </EmptyStatesHeader>
      )}
      illustration={drawTile}
      install={{ command: installs[framework], explanation: explanations[framework] }}
    />
  );
}
