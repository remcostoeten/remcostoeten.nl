import type { ReactNode } from 'react'

import { PlateHero } from './heroes/plate'
import { PortraitHero } from './heroes/portrait'

const heroes: Record<string, ReactNode> = {
    'personal-software-is-so-back': <PortraitHero />,
    'skriuw-a-year-and-1700-commits': <PlateHero subject='skriuw' />,
    'dora-one-interface-twelve-databases': <PlateHero subject='dora' />,
    'spoar-analytics-on-your-own-postgres': <PlateHero subject='spoar' />,
    'kiekje-screenshots-from-a-frozen-frame': <PlateHero subject='kiekje' />,
    'kuizer-a-disk-cleaner-that-checks-twice': <PlateHero subject='kuizer' />
}

/**
 * @name postHero
 * @description Returns the animated header art for a post, or null when the post has none.
 * @example <PageHeader art={postHero(post.slug)} title={post.title} />
 */
export function postHero(slug: string) {
    return heroes[slug] ?? null
}
