import Link from 'next/link'

import { PlateHero } from '@/core/components/blog/components/heroes/plate'
import { npmPackages } from '@/core/components/packages/data/packages'
import { PackagesList } from '@/core/components/packages/list/packages-list'
import { PageHeader } from '@/core/components/ui/page-header'
import { RevealSection } from '@/core/components/ui/reveal-section'
import { SectionBand } from '@/core/components/ui/section-band'
import { pageSEO } from '@/core/seo/metadata'

import '@/core/components/packages/styles/packages.css'

export const metadata = pageSEO({
    title: 'Open-source React packages',
    description:
        'Open-source React and TypeScript packages by Remco Stoeten: Spoar analytics, Auth Drawer, use-shortcut and Notifier.',
    path: '/packages'
})

export const instant = true

export default function PackagesPage() {
    return (
        <>
            <PageHeader
                art={<PlateHero subject='packages' />}
                lead={
                    <>
                        Small, focused React and TypeScript tools built from problems I kept running
                        into. For UI you copy into your own project, see the{' '}
                        <Link href='/components'>components</Link>.
                    </>
                }
                meta={`${npmPackages.length} packages`}
                title='Packages'
                trail={[{ href: '/packages', label: 'Packages' }]}
            />
            <SectionBand />
            <RevealSection className='ps-sec pk' id='all-packages'>
                <header className='ps-head'>
                    <h2>All packages</h2>
                    <span className='ps-meta'>npm</span>
                </header>
                <div className='ps-body'>
                    <PackagesList packages={npmPackages} />
                </div>
            </RevealSection>
        </>
    )
}
