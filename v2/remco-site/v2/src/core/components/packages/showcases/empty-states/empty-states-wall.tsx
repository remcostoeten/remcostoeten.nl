"use client";

import { Wall } from "../wall/wall";
import { EmptyStatesHeader } from "./empty-states-header";
import { wallEntries, type DemoEntry } from "./entries";
import type { Framework } from "./framework";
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

  return (
    <Wall
      canWarm={hasNoEntrance}
      Detail={WallDetail}
      docs={docs[framework]}
      entries={wallEntries}
      featuredId="photos"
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
