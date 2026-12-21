import { requirePackage } from '@/core/components/packages/data/packages'
import { EmptyStatesGuide } from '@/core/components/packages/showcases/empty-states/empty-states-guide'
import { stateCount } from '@/core/components/packages/showcases/empty-states/meta'
import { PageTop } from '@/core/components/packages/showcases/wall/page-top'
import { packageJsonLd, packageMetadata } from '@/core/components/packages/utils/package-seo'

const pkg = requirePackage('empty-states')

export const metadata = packageMetadata(pkg, {
    url: '/components/empty-states/opengraph-image',
    width: 1200,
    height: 630,
    alt: `Empty states for React: ${stateCount} animated empty state blocks for shadcn and Tailwind v4`
})

export const instant = true

export default function EmptyStatesPage() {
    return (
        <>
            <PageTop />
            <script
                type='application/ld+json'
                dangerouslySetInnerHTML={{
                    __html: packageJsonLd(pkg, null, {
                        license: 'https://opensource.org/licenses/MIT',
                        image: '/components/empty-states/opengraph-image',
                        dateModified: pkg.updatedAt
                    })
                }}
            />
            <EmptyStatesGuide />
        </>
    )
}
