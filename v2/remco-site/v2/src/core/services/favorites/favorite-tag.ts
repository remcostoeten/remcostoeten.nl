import type { FavoriteScope } from '@/types/semantics'

/**
 * @name favoriteTag
 * @description Cache tag of the totals of one wall.
 * @example cacheTag(favoriteTag('animated-icons'))
 */
export function favoriteTag(scope: FavoriteScope) {
    return `favorites:${scope}`
}
