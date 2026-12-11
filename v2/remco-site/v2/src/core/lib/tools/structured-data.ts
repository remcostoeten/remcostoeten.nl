import { site } from "@/core/configs/site-config";
import type { IsoDate, ToolCategory } from "@/types/semantics";

type ToolJsonLdInput = {
  name: string;
  description: string;
  slug: string;
  category: ToolCategory;
  updatedAt: IsoDate;
  featureList: readonly string[];
};

type Crumb = {
  name: string;
  path: `/${string}`;
};

function serialise(data: object) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

/**
 * @name toolJsonLd
 * @description Serialises the WebApplication schema for a browser tool page, escaped for inline script use.
 * @example <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toolJsonLd(input) }} />
 */
export function toolJsonLd({
  name,
  description,
  slug,
  category,
  updatedAt,
  featureList,
}: ToolJsonLdInput) {
  const url = new URL(`/tools/${slug}`, site.url).toString();
  return serialise({
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "@id": `${url}#application`,
    name,
    description,
    url,
    applicationCategory: category === "media" ? "MultimediaApplication" : "DeveloperApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript and a modern web browser.",
    isAccessibleForFree: true,
    offers: { "@type": "Offer", price: 0, priceCurrency: "EUR" },
    creator: { "@type": "Person", name: site.name, url: site.url },
    dateModified: updatedAt,
    featureList,
  });
}

/**
 * @name breadcrumbJsonLd
 * @description Serialises a BreadcrumbList schema from site-relative paths, escaped for inline script use.
 * @example breadcrumbJsonLd([{ name: "Home", path: "/" }, { name: "Tools", path: "/tools" }])
 */
export function breadcrumbJsonLd(crumbs: readonly Crumb[]) {
  return serialise({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: new URL(crumb.path, site.url).toString(),
    })),
  });
}
