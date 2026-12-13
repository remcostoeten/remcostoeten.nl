import { requirePackage } from "@/core/components/packages/data";
import { packageJsonLd, packageMetadata } from "@/core/components/packages/package-seo";
import { EmptyStatesGuide } from "@/core/components/packages/showcases/empty-states/empty-states-guide";
import { PageTop } from "@/core/components/packages/showcases/empty-states/page-top";

const pkg = requirePackage("empty-states");

export const metadata = packageMetadata(pkg);

export const instant = true;

export default function EmptyStatesPage() {
  return (
    <>
      <PageTop />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: packageJsonLd(pkg, null) }}
      />
      <EmptyStatesGuide />
    </>
  );
}
