/// <reference types="vite/types/importMeta.d.ts" />
import type { MDXContent } from "mdx/types";
import type { BlogPost } from "@/types/semantics";

const modules = import.meta.glob<MDXContent>("/content/blog/**/*.{md,mdx}", {
  import: "default",
});

/**
 * @name loadPostContent
 * @description Loads a post's MDX component as compiled at build time, because a Worker may not generate code from strings.
 * @example const Content = await loadPostContent(post);
 */
export async function loadPostContent(post: BlogPost) {
  return modules[`/content/blog/${post.file}`]();
}
