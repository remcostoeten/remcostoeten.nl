import { getCommitInfo } from '@/core/services/github-commit-info'

type Props = {
    params: Promise<{ sha: string }>
}

export async function GET(_: Request, { params }: Props) {
    const { sha } = await params
    const info = await getCommitInfo(sha)
    if (!info) return Response.json(null, { status: 404, headers: { 'Cache-Control': 'no-store' } })
    return Response.json(info, {
        headers: { 'Cache-Control': info.repo ? 'public, max-age=600' : 'no-store' }
    })
}
