import { cacheLife, cacheTag } from 'next/cache'

import type { FavoriteCounts, FavoriteScope } from '@/types/semantics'

import { readCounts } from './favorite-store'
import { favoriteTag } from './favorite-tag'

/**
 * @name getFavoriteCounts
 * @description Cached server read of the favorite totals of one wall. An unreachable store gives no totals instead of a broken page.
 * @example const counts = await getFavoriteCounts('animated-icons')
 */
export async function getFavoriteCounts(scope: FavoriteScope): Promise<FavoriteCounts> {
    'use cache'
    cacheTag(favoriteTag(scope))
    cacheLife('minutes')

    try {
        return await readCounts(scope)
    } catch (error) {
        console.error(`Could not read favorite counts of ${scope}`, error)
        return {}
    }
}
