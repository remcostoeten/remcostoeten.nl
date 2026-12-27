'use server'

import { updateTag } from 'next/cache'

import { iconMeta } from '@/core/components/packages/showcases/animated-icons/meta'
import { stateMeta } from '@/core/components/packages/showcases/empty-states/meta'
import type { FavoriteScope } from '@/types/semantics'

import { addCount } from './favorite-store'
import { favoriteTag } from './favorite-tag'

const known: Record<FavoriteScope, object> = {
    'animated-icons': iconMeta,
    'empty-states': stateMeta
}

/**
 * @name setFavorite
 * @description Server Action that counts a favorite or takes it back. Only ids of existing wall entries are counted. Returns false when nothing was saved.
 * @example const saved = await setFavorite('animated-icons', 'search', true)
 */
export async function setFavorite(scope: FavoriteScope, id: string, liked: boolean) {
    if (!Object.hasOwn(known, scope) || !Object.hasOwn(known[scope], id)) return false

    try {
        await addCount(scope, id, liked ? 1 : -1)
    } catch (error) {
        console.error(`Could not save a favorite of ${scope}`, error)
        return false
    }

    updateTag(favoriteTag(scope))
    return true
}
