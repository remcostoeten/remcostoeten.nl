'use client'

import { useLocalStorage } from '@/core/components/tools/hooks/use-local-storage'

import type { WallFavorites } from './wall'

/**
 * @name useWallFavorites
 * @description Favorites and notes of one wall, kept in the visitor's localStorage under its own scope, ready for the Wall's favorites prop.
 * @example
 * const favorites = useWallFavorites("animated-icons")
 * <Wall favorites={favorites} ... />
 */
export function useWallFavorites(scope: string): WallFavorites {
    const [ids, setIds] = useLocalStorage<string[]>(`${scope}:favorites`, [])
    const [notes, setNotes] = useLocalStorage<Record<string, string>>(`${scope}:notes`, {})

    return {
        ids,
        notes,
        toggle: (id) =>
            setIds((current) =>
                current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id]
            ),
        note: (id, message) => setNotes((current) => ({ ...current, [id]: message }))
    }
}
