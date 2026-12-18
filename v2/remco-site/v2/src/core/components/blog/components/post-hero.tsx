import type { ReactNode } from "react";
import { TerrainHero } from "./heroes/terrain";

const heroes: Record<string, ReactNode> = {
  "personal-software-is-so-back": <TerrainHero />,
};

/**
 * @name postHero
 * @description Returns the animated header art for a post, or null when the post has none.
 * @example <PageHeader art={postHero(post.slug)} title={post.title} />
 */
export function postHero(slug: string) {
  return heroes[slug] ?? null;
}
