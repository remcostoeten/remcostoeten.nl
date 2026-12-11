import { CopyButton } from "@/core/components/home/resources/copy-button";
import { GithubGlyph } from "@/core/components/home/projects/glyphs";
import "@/core/components/home/resources/resources.css";
import { HighlightedCommand, HighlightedLine } from "./code/highlight";
import type { DeveloperPackage } from "./data";
import "./packages.css";

type LinkItem = {
  label: string;
  href: string;
};

type LinksProps = {
  pkg: DeveloperPackage;
  short?: boolean;
};

type InstallProps = {
  command: string;
  label: string;
};

type PackageProps = {
  pkg: DeveloperPackage;
};

const external =
  "btn group/glyph gap-1.5 rounded-sm px-2 py-1 text-muted-foreground hover:text-foreground focus-visible:text-foreground active:scale-[0.97]";

function packageLinks(pkg: DeveloperPackage, short: boolean): LinkItem[] {
  const links: Array<LinkItem | null> = [
    pkg.docsUrl ? { label: short ? "Docs" : "Documentation", href: pkg.docsUrl } : null,
    pkg.npmUrl ? { label: "npm", href: pkg.npmUrl } : null,
    pkg.registryUrl ? { label: short ? "Registry" : "Registry item", href: pkg.registryUrl } : null,
    pkg.demoUrl && !short ? { label: "Live demo", href: pkg.demoUrl } : null,
    pkg.sourceUrl ? { label: "GitHub", href: pkg.sourceUrl } : null,
  ];
  return links.filter((link) => link !== null);
}

export function PackageLinks({ pkg, short = false }: LinksProps) {
  return (
    <div className="flex flex-wrap gap-2 text-xs">
      {packageLinks(pkg, short).map((link) => (
        <a className={external} href={link.href} key={link.label} rel="noopener" target="_blank">
          {link.label === "GitHub" ? <GithubGlyph /> : null}
          {link.label}
          <span aria-hidden="true">↗</span>
        </a>
      ))}
    </div>
  );
}

export function InstallLine({ command, label }: InstallProps) {
  return (
    <div className="rs-cmd">
      <code>
        <HighlightedCommand command={command} />
      </code>
      <CopyButton command={command} label={label} />
    </div>
  );
}

export function ApiList({ pkg }: PackageProps) {
  if (pkg.api.length === 0) return null;
  return (
    <dl className="pk-list mt-6">
      {pkg.api.map((item) => (
        <div key={item.name}>
          <dt>{item.name}</dt>
          <dd>{item.description}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ApiDetails({ pkg }: PackageProps) {
  if (!pkg.apiDetails) return null;
  return (
    <div className="mt-8 space-y-7">
      {pkg.apiDetails.map((item) => (
        <div key={item.name}>
          <h3 className="pk-h3">{item.name}</h3>
          <code className="mt-2 block overflow-x-auto rounded-[3px] border border-[hsl(var(--sh-border))] bg-[hsl(var(--sh-background))] px-3 py-2 font-mono text-xs text-[hsl(var(--sh-text))]">
            <HighlightedLine line={item.signature} />
          </code>
          <dl className="pk-list mt-2">
            {item.arguments.map((argument) => (
              <div key={argument.name}>
                <dt>{argument.name}</dt>
                <dd>{argument.description}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

type FallbackProps = {
  count: string;
};

export function ShowcaseFallback({ count }: FallbackProps) {
  return (
    <section aria-busy="true" className="ps-sec pk" data-shown="">
      <header className="ps-head">
        <h2>Components</h2>
        <span className="ps-meta">{count}</span>
      </header>
      <div className="min-h-[640px]" />
    </section>
  );
}
