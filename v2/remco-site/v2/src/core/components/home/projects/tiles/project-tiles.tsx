import type { ReactNode } from "react";
import { RowIcon } from "../glyphs";
import stats from "../project-stats.json";
import { projects } from "../projects-data";
import { DoraBase, DoraScene } from "./dora";
import { DownloadCount } from "./download-count";
import { KiekjeBase, KiekjeScene } from "./kiekje";
import { KuizerBase, KuizerScene } from "./kuizer";
import { ProjectPanel } from "./project-panel";
import { Pulse } from "./pulse";
import { SkriuwBase, SkriuwScene } from "./skriuw";
import { SpoarBase, SpoarScene } from "./spoar";
import { TileGrid, type TileItem } from "./tile-grid";
import "./tiles.css";

type Entry = {
  base: ReactNode;
  scene: ReactNode;
  line: string;
};

const entries: Record<string, Entry> = {
  skriuw: {
    base: <SkriuwBase />,
    scene: <SkriuwScene />,
    line: "Notes, journal and tasks. Works offline.",
  },
  dora: {
    base: <DoraBase />,
    scene: <DoraScene />,
    line: "One client for eleven databases.",
  },
  spoar: {
    base: <SpoarBase />,
    scene: <SpoarScene />,
    line: "Web analytics without cookies.",
  },
  kiekje: {
    base: <KiekjeBase />,
    scene: <KiekjeScene />,
    line: "Capture, mark up and record your Linux screen.",
  },
  kuizer: {
    base: <KuizerBase />,
    scene: <KuizerScene />,
    line: "Finds the build output and caches you can delete.",
  },
};

const day = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });

function latestRelease(tag?: { name: string; at: string }) {
  const version = tag?.name.match(/\d+\.\d+\.\d+(?:-[\w.]+)?$/)?.[0];
  return tag && version ? { version: `v${version}`, at: tag.at } : null;
}

export function ProjectTiles() {
  const items: TileItem[] = projects.map((project) => {
    const entry = entries[project.slug];
    const data = stats.projects.find((item) => item.slug === project.slug);
    const release = latestRelease(data?.tags[0]);
    return {
      slug: project.slug,
      title: project.title,
      panel: <ProjectPanel project={project} />,
      tile: (
        <>
          <div className="relative -mx-6 mb-1 h-[39.29cqw] overflow-hidden [content-visibility:auto] max-sm:h-[78.57cqw]">
            <Pulse slug={project.slug} />
            <svg
              aria-hidden="true"
              className="ob absolute inset-0 size-full"
              viewBox="-140 -118 280 220"
            >
              {entry.base}
            </svg>
            <svg
              aria-hidden="true"
              className="ob relative block size-full will-change-transform"
              viewBox="-140 -118 280 220"
            >
              {entry.scene}
            </svg>
          </div>
          <div className="flex items-center">
            <h3 className="grow font-serif text-[26px]/9 font-light tracking-[-0.01em]">
              {project.title}
            </h3>
            <a
              aria-label={`${project.title} on GitHub`}
              className="relative z-10 -m-2 p-2 text-muted-foreground outline-none transition-colors duration-150 hover:text-foreground focus-visible:text-foreground [&_svg]:size-4"
              href={project.github}
              rel="noopener"
              target="_blank"
            >
              <RowIcon kind="github" />
            </a>
          </div>
          <p className="mt-0.5 text-[13px]/5">{entry.line}</p>
          <div className="mt-4 flex items-center justify-between text-xs/5 text-muted-foreground">
            <DownloadCount value={data?.downloads ?? 0} />
            {release ? (
              <span className="flex items-center gap-2 font-mono text-[11px]">
                <span aria-hidden="true" className="size-1.5 rounded-full bg-(--tile-accent)" />
                <span className="text-foreground/80">{release.version}</span>
                <time dateTime={release.at}>{day.format(new Date(release.at))}</time>
              </span>
            ) : null}
          </div>
        </>
      ),
    };
  });
  return <TileGrid items={items} />;
}
