import { requirePackage } from '@/core/components/packages/data/packages'
import { IconsGuide } from '@/core/components/packages/showcases/animated-icons/icons-guide'
import { IconsWall } from '@/core/components/packages/showcases/animated-icons/icons-wall'
import { iconCount } from '@/core/components/packages/showcases/animated-icons/meta'
import { packageJsonLd, packageMetadata } from '@/core/components/packages/utils/package-seo'

import '@/core/components/packages/styles/packages.css'

const pkg = requirePackage('animated-icons')

export const metadata = packageMetadata(pkg, {
    url: '/components/animated-icons/opengraph-image',
    width: 1200,
    height: 630,
    alt: `Animated icons for React: ${iconCount} animated SVG stroke icons with CSS keyframes for shadcn`
})

export const instant = true

export default function AnimatedIconsPage() {
    return (
        <>
            <script
                type='application/ld+json'
                dangerouslySetInnerHTML={{
                    __html: packageJsonLd(pkg, null, {
                        license: 'https://opensource.org/licenses/MIT',
                        image: '/components/animated-icons/opengraph-image',
                        dateModified: pkg.updatedAt
                    })
                }}
            />
            <div className='[--font-geist:var(--font-figtree)]'>
                <IconsWall install={pkg.install} />
            </div>
            <IconsGuide />
        </>
    )
}
