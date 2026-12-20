import type { ReactNode } from 'react'

import { PortraitHero } from './heroes/portrait'

const heroes: Record<string, ReactNode> = {
    'personal-software-is-so-back': <PortraitHero />
}

/**
 * @name postHero
 * @description Returns the animated header art for a post, or null when the post has none.
 * @example <PageHeader art={postHero(post.slug)} title={post.title} />
 */
export function postHero(slug: string) {
    return heroes[slug] ?? null
}
