import { getDeveloperPackage, npmPackages } from '@/core/components/packages/data/packages'
import { renderComponentOg } from '@/core/components/packages/utils/component-og'

export function generateStaticParams() {
    return npmPackages.map((pkg) => ({ slug: pkg.slug }))
}

type Context = {
    params: Promise<{ slug: string }>
}

export async function GET(_request: Request, { params }: Context) {
    const { slug } = await params
    const pkg = getDeveloperPackage(slug)
    if (!pkg?.npmUrl) return new Response('Not found', { status: 404 })
    return renderComponentOg({
        heading: pkg.name,
        subtitle: pkg.tagline,
        footer: `remcostoeten.com/packages/${pkg.slug}`
    })
}
