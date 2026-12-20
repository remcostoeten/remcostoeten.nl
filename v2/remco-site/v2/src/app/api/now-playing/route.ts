import { connection } from 'next/server'

import { getNowPlaying } from '@/core/services/spotify'

export async function GET() {
    await connection()
    return Response.json(await getNowPlaying(), { headers: { 'Cache-Control': 'no-store' } })
}
