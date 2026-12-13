import { requirePackage } from "@/core/components/packages/data";
import { LazyDemo } from "@/core/components/packages/lazy-demo";
import { ShowcaseFallback } from "@/core/components/packages/package-parts";
import { packageJsonLd, packageMetadata } from "@/core/components/packages/package-seo";
import { PageHeader } from "@/core/components/ui/page-header";
import { SectionBand } from "@/core/components/ui/section-band";

const pkg = requirePackage("animated-icons");

export const metadata = packageMetadata(pkg);

export const instant = true;

export default function AnimatedIconsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: packageJsonLd(pkg, null) }}
      />
      <PageHeader
        lead="Stroke icons whose parts move on hover, focus or state changes. Each part has its own CSS keyframes, so there is no animation library. Pick an icon, tune it, and take the source."
        meta="71 icons · TSX + CSS"
        title="Animated icons"
        trail={[
          { href: "/components", label: "Components" },
          { href: "/components/animated-icons", label: "Animated icons" },
        ]}
      />
      <SectionBand />
      <LazyDemo name="animated-icons">
        <ShowcaseFallback count="71 icons" />
      </LazyDemo>
    </>
  );
}
