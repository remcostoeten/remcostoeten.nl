import { requirePackage } from "@/core/components/packages/data";
import { packageJsonLd, packageMetadata } from "@/core/components/packages/package-seo";
import "@/core/components/packages/packages.css";
import { IconsGuide } from "@/core/components/packages/showcases/animated-icons/icons-guide";
import { IconsWall } from "@/core/components/packages/showcases/animated-icons/icons-wall";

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
      <div className="[--font-geist:var(--font-figtree)]">
        <IconsWall install={pkg.install} />
      </div>
      <IconsGuide />
    </>
  );
}
