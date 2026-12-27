'use client'

import { startTransition, useOptimistic, useState } from 'react'

import { useLocalStorage } from '@/core/components/tools/hooks/use-local-storage'
import { setFavorite } from '@/core/services/favorites/set-favorite'
import type { FavoriteCounts, FavoriteScope } from '@/types/semantics'

import type { WallFavorites } from './wall'

type Change = {
    id: string
    step: 1 | -1
}

function applyChange(counts: FavoriteCounts, { id, step }: Change): FavoriteCounts {
    return { ...counts, [id]: Math.max((counts[id] ?? 0) + step, 0) }
}

/**
 * @name useWallFavorites
 * @description Favorites of one wall: which ones are yours and your notes stay in localStorage, the totals come from the server and change optimistically while the Server Action runs.
 * @example
 * const favorites = useWallFavorites("animated-icons", counts)
 * <Wall favorites={favorites} ... />
 */
export function useWallFavorites(scope: FavoriteScope, counts: FavoriteCounts): WallFavorites {
    const [ids, setIds] = useLocalStorage<string[]>(`${scope}:favorites`, [])
    const [notes, setNotes] = useLocalStorage<Record<string, string>>(`${scope}:notes`, {})
    const [totals, changeTotal] = useOptimistic(counts, applyChange)
    const [failures, setFailures] = useState(0)

    function mark(id: string, liked: boolean) {
        setIds((current) => {
            const others = current.filter((entry) => entry !== id)
            return liked ? [...others, id] : others
        })
    }

    return {
        ids,
        notes,
        failures,
        count: (id) => Math.max(totals[id] ?? 0, ids.includes(id) ? 1 : 0),
        toggle: (id) => {
            const liked = !ids.includes(id)
            mark(id, liked)
            startTransition(async () => {
                changeTotal({ id, step: liked ? 1 : -1 })
                const saved = await setFavorite(scope, id, liked).catch(() => false)
                if (saved) return
                mark(id, !liked)
                setFailures((current) => current + 1)
            })
        },
        note: (id, message) => setNotes((current) => ({ ...current, [id]: message }))
    }
}
