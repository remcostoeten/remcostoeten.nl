import { neon } from '@neondatabase/serverless'

import type { FavoriteCounts, FavoriteScope } from '@/types/semantics'

function database() {
    const url = process.env.DATABASE_URL
    if (!url) throw new Error('DATABASE_URL is not set')
    return neon(url)
}

/**
 * @name readCounts
 * @description Number of votes per entry of one wall.
 * @example const counts = await readCounts('animated-icons')
 */
export async function readCounts(scope: FavoriteScope): Promise<FavoriteCounts> {
    const sql = database()
    const rows = await sql`
        SELECT entry_id, count(*)::int AS total
        FROM v2026_component_favorite_votes
        WHERE scope = ${scope}
        GROUP BY entry_id
    `
    return Object.fromEntries(rows.map((row) => [row.entry_id, row.total]))
}

/**
 * @name saveVote
 * @description Adds or removes the one vote a visitor has on an entry. Returns false when nothing changed.
 * @example const changed = await saveVote('animated-icons', 'search', visitor, true)
 */
export async function saveVote(scope: FavoriteScope, id: string, visitor: string, liked: boolean) {
    const sql = database()
    const rows = liked
        ? await sql`
              INSERT INTO v2026_component_favorite_votes (scope, entry_id, visitor)
              VALUES (${scope}, ${id}, ${visitor})
              ON CONFLICT DO NOTHING
              RETURNING 1
          `
        : await sql`
              DELETE FROM v2026_component_favorite_votes
              WHERE scope = ${scope} AND entry_id = ${id} AND visitor = ${visitor}
              RETURNING 1
          `
    return rows.length > 0
}
