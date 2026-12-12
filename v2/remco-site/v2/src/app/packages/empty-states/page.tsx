import { Geist } from "next/font/google";
import Link from "next/link";
import { requirePackage } from "@/core/components/packages/data";
import { LazyDemo } from "@/core/components/packages/lazy-demo";
import { ShowcaseFallback } from "@/core/components/packages/package-parts";
import { packageJsonLd, packageMetadata } from "@/core/components/packages/package-seo";
import { PageHeader } from "@/core/components/ui/page-header";
import { RevealSection } from "@/core/components/ui/reveal-section";
import { SectionBand } from "@/core/components/ui/section-band";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist", preload: false });

const pkg = requirePackage("empty-states");

export const metadata = packageMetadata(pkg);

export const instant = true;

export default function EmptyStatesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: packageJsonLd(pkg, null) }}
      />
      <PageHeader
        lead={
          <>
            One React <code>EmptyState</code> component and a set of animated illustrations for
            empty lists, searches, inboxes, uploads and offline screens. Styled with Tailwind v4 and
            themed through CSS variables. Preview a state, change its props, and copy the source.
          </>
        }
        meta="26 states · TSX + Tailwind v4"
        title="Empty states"
        trail={[
          { href: "/packages", label: "Packages" },
          { href: "/packages/empty-states", label: "Empty states" },
        ]}
      />
      <SectionBand />
      <LazyDemo className={geist.variable} name="empty-states">
        <ShowcaseFallback count="26 states" />
      </LazyDemo>
      <SectionBand />
      <RevealSection className="ps-sec" id="gpui">
        <header className="ps-head">
          <h2>Building in Rust?</h2>
        </header>
        <div className="ps-body">
          <p className="ps-lead">
            Fourteen of these empty states also exist as a{" "}
            <Link href="/packages/gpui-empty-states">GPUI empty state crate</Link> for native
            desktop apps written with GPUI.
          </p>
        </div>
      </RevealSection>
    </>
  );
}
