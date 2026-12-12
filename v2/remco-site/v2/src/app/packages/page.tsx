import { developerPackages } from "@/core/components/packages/data";
import { PackagesList } from "@/core/components/packages/list/packages-list";
import "@/core/components/packages/packages.css";
import { PageHeader } from "@/core/components/ui/page-header";
import { RevealSection } from "@/core/components/ui/reveal-section";
import { SectionBand } from "@/core/components/ui/section-band";
import { pageSEO } from "@/core/lib/seo";

export const metadata = pageSEO({
  title: "Open-source React packages",
  description:
    "Open-source React and TypeScript packages by Remco Stoeten: Spoar analytics, Auth Drawer, use-shortcut, Notifier, empty states and animated icons, plus a Rust crate with empty states for GPUI.",
  path: "/packages",
});

export const instant = true;

export default function PackagesPage() {
  return (
    <>
      <PageHeader
        lead="Small, focused React and TypeScript tools built from problems I kept running into, plus one Rust crate for GPUI. The npm packages install like any dependency; the UI resources copy their source into your project with the shadcn CLI."
        meta={`${developerPackages.length} packages`}
        title="Packages"
        trail={[{ href: "/packages", label: "Packages" }]}
      />
      <SectionBand />
      <RevealSection className="ps-sec pk" id="all-packages">
        <header className="ps-head">
          <h2>All packages</h2>
          <span className="ps-meta">npm, shadcn and crates.io</span>
        </header>
        <div className="ps-body">
          <PackagesList />
        </div>
      </RevealSection>
    </>
  );
}
