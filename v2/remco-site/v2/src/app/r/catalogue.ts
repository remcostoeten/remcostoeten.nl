import { requirePackage } from '@/core/components/packages/data/packages'
import { iconEntries } from '@/core/components/packages/showcases/animated-icons/entries'
import { wallEntries } from '@/core/components/packages/showcases/empty-states/entries'
import { collections, type Collection } from '@/core/components/packages/showcases/wall/setup'

export const catalogue = (Object.keys(collections) as Collection[]).map((slug) => {
    const preview = `https://www.remcostoeten.nl/components/${slug}`
    const entries = slug === 'animated-icons' ? iconEntries : wallEntries
    return {
        slug,
        name: collections[slug],
        preview,
        install: requirePackage(slug).install,
        items: entries.map(({ id, name, summary }) => ({
            id,
            name,
            summary,
            preview: `${preview}?component=${id}`
        }))
    }
})
