import Link from "@/v1/components/ui/hard-link";
import type { Route } from "next";
import {
  CalendarIllustration,
  ProjectIllustration,
  RecordIllustration,
  SearchIllustration,
} from "@/v1/components/home/empty-state/illustrations";

type Props = {
  href: string;
};

const tiles = [
  ["Records", <RecordIllustration key="records" />],
  ["Projects", <ProjectIllustration key="projects" />],
  ["Search", <SearchIllustration key="search" />],
  ["Calendar", <CalendarIllustration key="calendar" />],
] as const;

export function GpuiTiles({ href }: Props) {
  return (
    <ul className="grid grid-cols-2 border-t border-l border-border/70 bg-background [--es-background:var(--color-background)] [--es-border:var(--color-border)] [--es-foreground:var(--color-foreground)] [--es-muted:var(--color-muted-foreground)] [--es-surface:var(--color-background)]">
      {tiles.map(([name, illustration]) => (
        <li key={name} className="border-r border-b border-border/70">
          <Link
            href={href as Route}
            data-loop="float"
            className="group flex h-full flex-col items-center gap-1.5 px-2 pt-2.5 pb-2 text-muted-foreground transition-colors duration-150 ease-out hover:bg-muted/30 hover:text-foreground focus-visible:outline-none focus-visible:bg-muted/40 focus-visible:text-foreground"
          >
            <span className="flex h-14 items-center justify-center [&>div]:[zoom:0.45]">
              {illustration}
            </span>
            <span className="text-center font-mono text-[11px] text-foreground/80">
              Illustration::{name}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
