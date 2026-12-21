import Link from 'next/link'

import { setupPrompt } from '@/core/components/packages/showcases/wall/setup'
import { SetupButton } from '@/core/components/packages/showcases/wall/setup-button'
import { PageHeader } from '@/core/components/ui/page-header'
import { pageSEO } from '@/core/seo/metadata'

import { catalogue } from './catalogue'

export const metadata = pageSEO({
    title: 'Component catalogue',
    description:
        'Browse animated React icons and empty states for React and GPUI. Open a live preview or copy setup instructions for a coding agent.',
    path: '/r'
})

export default function CataloguePage() {
    return (
        <>
            <PageHeader
                title='Component catalogue'
                trail={[{ href: '/r', label: 'Catalogue' }]}
                lead={
                    <>
                        Select a component to preview it. Copy a setup prompt to install a whole
                        collection with your coding agent. <a href='/r/catalogue.json'>View JSON</a>
                    </>
                }
            />
            {catalogue.map(({ slug, name, items, install }) => (
                <section
                    key={slug}
                    id={slug}
                    className='scroll-mt-12 border-t border-(--color-border-subtle) px-6 py-6'
                >
                    <header className='mb-4 flex flex-wrap items-center justify-between gap-x-4'>
                        <h2 className='font-reckless text-2xl'>
                            <Link href={`/components/${slug}`}>{name}</Link>{' '}
                            <span className='font-mono text-xs text-muted-foreground'>
                                {items.length}
                            </span>
                        </h2>
                        <SetupButton prompt={setupPrompt(slug, install, items)} />
                    </header>
                    <ul className='grid gap-x-6 sm:grid-cols-2 lg:grid-cols-3'>
                        {items.map((item) => (
                            <li key={item.id} className='border-t border-(--color-border-subtle)'>
                                <Link
                                    className='group block py-3 text-sm hover:underline focus-visible:underline'
                                    href={`/components/${slug}?component=${item.id}`}
                                >
                                    {item.name}
                                    <span className='block text-xs text-muted-foreground'>
                                        {item.summary}
                                    </span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </>
    )
}
