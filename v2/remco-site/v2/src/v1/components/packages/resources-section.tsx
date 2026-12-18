import type { ReactNode } from "react";
import Link from "@/v1/components/ui/hard-link";
import { ArrowUpRight, Braces } from "lucide-react";
import type { Route } from "next";
import { Section } from "@/v1/components/ui/section";
import { DrawArrow } from "@/v1/components/ui/micro-glyphs";
import { developerPackages } from "@/core/components/packages/data/packages";
import { EmptyStateTiles } from "./empty-states/tiles";
import { GpuiTiles } from "./gpui-empty-states/tiles";
import { demoEntries } from "./empty-states/entries";
import { IconTicker } from "./animated-icons/icon-ticker";
import { iconEntries } from "./animated-icons/entries";
import { InstallCommand } from "./install-command";

type ResourcePreview = {
  count: string;
  label: string;
  render: (href: string) => ReactNode;
};

const previews: Partial<Record<string, ResourcePreview>> = {
  "empty-states": {
    count: `${demoEntries.length} states`,
    label: "Copyable source",
    render: (href) => <EmptyStateTiles href={href} />,
  },
  "animated-icons": {
    count: `${iconEntries.length} icons`,
    label: "Copyable source",
    render: (href) => <IconTicker href={href} />,
  },
  "gpui-empty-states": {
    count: "14 illustrations",
    label: "Rust crate for GPUI",
    render: (href) => <GpuiTiles href={href} />,
  },
};

const resources = developerPackages.filter((pkg) => !pkg.npmUrl && previews[pkg.slug]);

export function ResourcesSection() {
  if (resources.length === 0) return null;

  return (
    <Section
      title="UI resources"
      noHeaderMargin
      className="!mb-0"
      headerAction={
        <Link
          href={"/components" as Route}
          className="group flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground rounded-sm focus-visible:outline-none focus-visible:bg-muted focus-visible:text-foreground"
        >
          View all
          <DrawArrow />
        </Link>
      }
    >
      <p className="px-4 pt-4 pb-4 font-mono text-sm leading-relaxed tracking-tight text-muted-foreground/80 md:px-5">
        Components I built for my own projects, published as a shadcn registry. One command copies
        the source into your codebase, so you can edit it like any other file. Nothing lands in{" "}
        <code className="rounded-sm border border-border/60 bg-muted/40 px-1 py-px text-[0.85em] text-foreground/80">
          node_modules
        </code>
        . The empty states also exist as a Rust crate for GPUI desktop apps.
      </p>
      {resources.map((resource) => {
        const href = `/components/${resource.slug}`;
        const preview = previews[resource.slug];

        return (
          <article
            key={resource.slug}
            className="grid gap-5 border-t border-dashed border-border/70 bg-muted/15 p-4 md:grid-cols-[minmax(0,1fr)_minmax(280px,1fr)] md:p-5"
          >
            <div className="flex min-w-0 flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground">
                  <span className="flex size-6 items-center justify-center border border-border/70 bg-background text-muted-foreground">
                    <Braces className="size-3.5" aria-hidden="true" />
                  </span>
                  <span>{preview?.label}</span>
                  <span className="text-muted-foreground/60">{preview?.count}</span>
                </div>
                <Link
                  href={href as Route}
                  prefetch
                  className="group block rounded-sm focus-visible:outline-none focus-visible:bg-muted"
                >
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-medium tracking-tight text-foreground">
                      {resource.name}
                    </h3>
                    <ArrowUpRight
                      className="size-3.5 text-muted-foreground transition-transform duration-150 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mt-1 max-w-[52ch] text-sm leading-relaxed text-muted-foreground">
                    {resource.tagline}
                  </p>
                </Link>
              </div>
              <InstallCommand command={resource.install} />
            </div>
            {preview?.render(href)}
          </article>
        );
      })}
    </Section>
  );
}
