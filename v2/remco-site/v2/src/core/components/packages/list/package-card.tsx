import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { EmptyStateStage } from "@/core/components/home/resources/empty-state-stage";
import { IconStage } from "@/core/components/home/resources/icon-stage";
import { HighlightedLine } from "../code/highlight";
import type { DeveloperPackage } from "../data";
import { LazyDemo } from "../lazy-demo";
import { InstallLine, PackageLinks } from "../package-parts";

type Props = {
  pkg: DeveloperPackage;
  version: string | null;
  downloads: number | null;
};

const downloadFormat = new Intl.NumberFormat("en", { notation: "compact" });

function CodeStage({ pkg }: { pkg: DeveloperPackage }) {
  return (
    <div className="pk-stage bg-[hsl(var(--sh-background))]" aria-hidden="true">
      <pre className="p-4 font-mono text-[11px] leading-5 text-[hsl(var(--sh-text))]">
        <code>
          {pkg.quickStart.split("\n").map((line, index) => (
            <span className="block whitespace-pre" key={`${index}-${line}`}>
              <HighlightedLine line={line} />
            </span>
          ))}
        </code>
      </pre>
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-linear-to-t from-[hsl(var(--sh-background))] to-transparent" />
    </div>
  );
}

function CardStage({ pkg }: { pkg: DeveloperPackage }): ReactNode {
  if (pkg.slug === "analytics")
    return (
      <LazyDemo className="pk-stage" name="spoar-preview">
        {null}
      </LazyDemo>
    );
  if (pkg.slug === "auth-drawer")
    return (
      <LazyDemo className="pk-stage" name="auth-drawer-preview">
        {null}
      </LazyDemo>
    );
  if (pkg.slug === "empty-states") return <EmptyStateStage />;
  if (pkg.slug === "animated-icons") return <IconStage />;
  if (pkg.slug === "gpui-empty-states")
    return (
      <div className="pk-stage">
        <Image
          alt="The 14 isometric GPUI empty state illustrations"
          className="size-full object-cover"
          height={707}
          sizes="(max-width: 760px) 100vw, 344px"
          src="/gpui-empty-states/gpui-empty-states-illustrations.webp"
          width={1100}
        />
      </div>
    );
  return <CodeStage pkg={pkg} />;
}

export function PackageCard({ pkg, version, downloads }: Props) {
  return (
    <article className="group ps-card">
      <i aria-hidden="true" className="ps-marks" />
      <div className="ps-card-in pk-card-in">
        <CardStage pkg={pkg} />
        <div className="pk-body">
          <h3 className="pk-title">
            <Link
              className="outline-none transition-colors hover:text-foreground focus-visible:underline"
              href={`/packages/${pkg.slug}`}
              prefetch
            >
              {pkg.name}
            </Link>
            {version ? <span className="pk-badge">v{version}</span> : null}
          </h3>
          <p className="pk-desc">{pkg.tagline}</p>
          <div className="mt-3">
            <InstallLine command={pkg.install} label={`Copy install command for ${pkg.name}`} />
          </div>
          <div className="pk-foot">
            <div className="flex flex-wrap gap-2 text-xs">
              <Link
                className="btn gap-1.5 rounded-sm px-2 py-1 text-foreground active:scale-[0.97]"
                href={`/packages/${pkg.slug}`}
                prefetch
              >
                Details
                <span className="sr-only"> about {pkg.name}</span>
              </Link>
              <PackageLinks pkg={pkg} short />
            </div>
            {downloads !== null ? (
              <span className="pk-meta">
                <b>{downloadFormat.format(downloads)}</b> downloads/wk
              </span>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
}
