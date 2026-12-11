import type { Metadata } from "next";
import { site } from "@/core/configs/site-config";

type PageSEO = {
  title: string;
  description: string;
  path: `/${string}`;
  image?: `/${string}`;
  article?: {
    publishedTime: string;
    modifiedTime?: string;
    section?: string;
    tags?: readonly string[];
  };
};

const defaultImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: `${site.name}, ${site.jobTitle.toLowerCase()} from the Netherlands`,
};

export function pageSEO({ title, description, path, image, article }: PageSEO): Metadata {
  const url = new URL(path, site.url).toString();
  const socialTitle = `${title} | ${site.name}`;

  return {
    title,
    description,
    alternates: {
      canonical: url,
      types: { "application/rss+xml": "/rss" },
    },
    openGraph: {
      siteName: site.name,
      title: socialTitle,
      description,
      url,
      images: [image ? { url: image } : defaultImage],
      ...(article
        ? {
            type: "article" as const,
            publishedTime: article.publishedTime,
            modifiedTime: article.modifiedTime,
            section: article.section,
            tags: article.tags ? [...article.tags] : undefined,
            authors: [site.url],
          }
        : { type: "website" as const }),
    },
    twitter: {
      card: "summary_large_image",
      creator: "@remcostoeten",
      title: socialTitle,
      description,
    },
  };
}

/**
 * @name notFoundMetadata
 * @description Metadata for a dynamic route whose param matches nothing: a not-found title and noindex.
 * @example if (!post) return notFoundMetadata("Post not found");
 */
export function notFoundMetadata(title = "Page not found"): Metadata {
  return { title, robots: { index: false } };
}
