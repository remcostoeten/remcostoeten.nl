import Link from 'next/link'
import { Suspense } from 'react'

import { npmPackages } from '@/core/components/packages/data/packages'
import { PackagesList } from '@/core/components/packages/list/packages-list'
import { RevealSection } from '@/core/components/ui/reveal-section'
import { SectionBand } from '@/core/components/ui/section-band'

import { Harness } from './harness'

import '@/core/components/packages/styles/packages.css'

export const metadata = { title: 'Packages prototypes', robots: { index: false, follow: false } }

type Props = { searchParams: Promise<{ v?: string }> }

async function Picked({ searchParams }: Props) {
    const { v } = await searchParams
    return (
        <Harness
            requested={Number(v)}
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
    )
}
export default function Page({ searchParams }: Props) {
    return (
        <>
            <Suspense>
                <Picked searchParams={searchParams} />
            </Suspense>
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
