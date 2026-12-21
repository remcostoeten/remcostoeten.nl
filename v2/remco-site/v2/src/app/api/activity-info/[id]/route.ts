import { getActivityInfo } from '@/core/services/github-activity-info'

type Props = {
    params: Promise<{ id: string }>
}

export async function GET(_: Request, { params }: Props) {
    const { id } = await params
    const info = await getActivityInfo(id)
    if (!info) return Response.json(null, { status: 404, headers: { 'Cache-Control': 'no-store' } })
    return Response.json(info, {
        headers: { 'Cache-Control': info.repo ? 'public, max-age=600' : 'no-store' }
    })
}
