"use client";

import { useEffect } from "react";
import { installIconHover } from "@/core/components/packages/animated-icons/icon-frame";
import { TermLink } from "../wall/term-link";
import { Wall } from "../wall/wall";
import { WallHeader, wallLinkClass } from "../wall/wall-header";
import { iconEntries, type IconEntry } from "./entries";
import { IconDetail } from "./icon-detail";

type Props = {
  install: string;
};

const docs = { id: "install", label: "How to use them" };

const shadcn = {
  signature: 'import { Button } from "@/components/ui/button"',
  text: "Ready-made React components that are copied into your project as source code, so you can change them. Its command also installs components from other sites, like this one.",
};

function drawTile(entry: IconEntry) {
  return <entry.Icon size={28} />;
}

function drawHeader() {
  return (
    <WallHeader
      color="text-[hsl(var(--sh-function))]"
      framework="React"
      name="Animated Icons"
      title="Animated icons for"
    >
      <p>
        {iconEntries.length}&nbsp;React stroke icons whose parts move on hover, keyboard focus or a
        change of state. Each part has its own CSS keyframes, so there is no animation library.
      </p>
      <p>
        Install them with one{" "}
        <TermLink doc={shadcn} href="https://ui.shadcn.com">
          shadcn
        </TermLink>{" "}
        command, or click an icon to copy its code or install only that one. The trigger, size and
        stroke width can all be changed.
      </p>
      <p>
        Further down you can read{" "}
        <a className={wallLinkClass} href="#install">
          how to install and play them
        </a>
        .
      </p>
    </WallHeader>
  );
}

export function IconsWall({ install }: Props) {
  useEffect(() => installIconHover(), []);

  return (
    <Wall
      Detail={IconDetail}
      dense
      docs={docs}
      entries={iconEntries}
      featuredId="search"
      header={drawHeader}
      hoverPlays
      illustration={drawTile}
      install={{
        command: install,
        explanation: `Adds all ${iconEntries.length} icons to components/animated-icons`,
      }}
    />
  );
}
