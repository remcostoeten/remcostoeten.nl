import Link from 'next/link'

import { uiComponents } from '@/core/components/packages/data/packages'
import { PackagesList } from '@/core/components/packages/list/packages-list'
import { PageHeader } from '@/core/components/ui/page-header'
import { RevealSection } from '@/core/components/ui/reveal-section'
import { SectionBand } from '@/core/components/ui/section-band'
import { pageSEO } from '@/core/seo/metadata'

import '@/core/components/packages/styles/packages.css'

export const metadata = pageSEO({
    title: 'React and GPUI components',
    description:
        'UI components by Remco Stoeten: animated React empty states and animated SVG icons to copy with the shadcn CLI, plus empty states for GPUI apps in Rust.',
    path: '/components'
})

export const instant = true

export default function ComponentsPage() {
    return (
        <>
            <PageHeader
                lead={
                    <>
                        Empty states and animated icons from my own projects. The React components
                        copy their source into your codebase with the shadcn CLI, and the GPUI empty
                        states install as a Rust crate. For npm libraries, see the{' '}
                        <Link href='/packages'>packages</Link>.
                    </>
                }
                title='Components'
                trail={[{ href: '/components', label: 'Components' }]}
            />
            <SectionBand />
            <RevealSection className='ps-sec pk' id='all-components'>
                <header className='ps-head'>
                    <h2>All components</h2>
                    <span className='ps-meta'>shadcn and crates.io</span>
                </header>
                <div className='ps-body'>
                    <PackagesList packages={uiComponents} />
                </div>
            </RevealSection>
        </>
    )
}
