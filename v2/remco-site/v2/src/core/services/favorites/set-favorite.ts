'use server'

import { updateTag } from 'next/cache'

import { iconMeta } from '@/core/components/packages/showcases/animated-icons/meta'
import { stateMeta } from '@/core/components/packages/showcases/empty-states/meta'
import type { FavoriteScope } from '@/types/semantics'

import { saveVote } from './favorite-store'
import { favoriteTag } from './favorite-tag'
import { visitorHash } from './visitor'

const known: Record<FavoriteScope, object> = {
    'animated-icons': iconMeta,
    'empty-states': stateMeta
}

/**
 * @name setFavorite
 * @description Server Action that casts or takes back the vote of this visitor. One vote per entry, and only ids of existing wall entries count. Returns false when nothing was saved.
 * @example const saved = await setFavorite('animated-icons', 'search', true)
 */
export async function setFavorite(scope: FavoriteScope, id: string, liked: boolean) {
    if (!Object.hasOwn(known, scope) || !Object.hasOwn(known[scope], id)) return false

    try {
        const changed = await saveVote(scope, id, await visitorHash(), liked)
        if (changed) updateTag(favoriteTag(scope))
    } catch (error) {
        console.error(`Could not save a favorite of ${scope}`, error)
        return false
    }

    return true
}
