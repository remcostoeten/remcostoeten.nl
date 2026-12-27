import { neon } from '@neondatabase/serverless'

import type { FavoriteCounts, FavoriteScope } from '@/types/semantics'

function database() {
    const url = process.env.DATABASE_URL
    if (!url) throw new Error('DATABASE_URL is not set')
    return neon(url)
}

/**
 * @name readCounts
 * @description Totals of one wall from the v2026_component_favorites table.
 * @example const counts = await readCounts('animated-icons')
 */
export async function readCounts(scope: FavoriteScope): Promise<FavoriteCounts> {
    const sql = database()
    const rows =
        await sql`SELECT entry_id, total FROM v2026_component_favorites WHERE scope = ${scope}`
    return Object.fromEntries(rows.map((row) => [row.entry_id, row.total]))
}

/**
 * @name addCount
 * @description Moves the total of one entry up or down in one statement, never below zero.
 * @example await addCount('animated-icons', 'search', 1)
 */
export async function addCount(scope: FavoriteScope, id: string, step: 1 | -1) {
    const sql = database()
    await sql`
        INSERT INTO v2026_component_favorites (scope, entry_id, total)
        VALUES (${scope}, ${id}, ${Math.max(step, 0)})
        ON CONFLICT (scope, entry_id) DO UPDATE
        SET total = GREATEST(v2026_component_favorites.total + ${step}, 0), updated_at = now()
    `
}
