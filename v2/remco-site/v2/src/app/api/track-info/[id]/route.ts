import { getTrackInfo } from '@/core/services/spotify-track-info'

type Props = {
    params: Promise<{ id: string }>
}

export async function GET(_: Request, { params }: Props) {
    const { id } = await params
    const info = await getTrackInfo(id)
    if (!info) return Response.json(null, { status: 404, headers: { 'Cache-Control': 'no-store' } })
    const complete = info.album !== null && info.artists.length > 0
    return Response.json(info, {
        headers: { 'Cache-Control': complete ? 'public, max-age=3600' : 'no-store' }
    })
}
