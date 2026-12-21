import { requirePackage } from '@/core/components/packages/data/packages'
import { iconMeta } from '@/core/components/packages/showcases/animated-icons/meta'
import { stateMeta } from '@/core/components/packages/showcases/empty-states/meta'
import { collections, type Collection } from '@/core/components/packages/showcases/wall/setup'
import { site } from '@/core/configs/site-config'

type Meta = Readonly<Record<string, { name: string; summary: string }>>

function itemsOf(meta: Meta, preview: string) {
    return Object.entries(meta).map(([id, { name, summary }]) => ({
        id,
        name,
        summary,
        preview: `${preview}?component=${id}`
    }))
}

export const catalogue = (Object.keys(collections) as Collection[]).map((slug) => {
    const preview = `${site.url}/components/${slug}`
    return {
        slug,
        name: collections[slug],
        preview,
        install: requirePackage(slug).install,
        items: itemsOf(slug === 'animated-icons' ? iconMeta : stateMeta, preview)
    }
})
