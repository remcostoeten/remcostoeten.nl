import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { InstallLine } from '@/core/components/packages/code/install-line'
import { PackageCode } from '@/core/components/packages/code/package-code'
import { LazyDemo, type DemoName } from '@/core/components/packages/components/lazy-demo'
import {
    ApiDetails,
    ApiList,
    PackageLinks
} from '@/core/components/packages/components/package-parts'
import {
    getDeveloperPackage,
    getNpmPackage,
    npmPackages,
    type DeveloperPackage
} from '@/core/components/packages/data/packages'
import { packageJsonLd, packageMetadata } from '@/core/components/packages/utils/package-seo'
import { PageHeader } from '@/core/components/ui/page-header'
import { RevealSection } from '@/core/components/ui/reveal-section'
import { SectionBand } from '@/core/components/ui/section-band'
import { notFoundMetadata } from '@/core/seo/metadata'

type Props = {
    params: Promise<{ slug: string }>
}

const demos: Partial<Record<string, { name: DemoName; lead: string; height: string }>> = {
    'auth-drawer': {
        name: 'auth-drawer',
        lead: 'The real drawer, running on this page against the mock adapter. Sign in, register, OAuth and password reset all work.',
        height: 'min-h-30 sm:min-h-26'
    },
    notifier: {
        name: 'notifier',
        lead: 'Save the form to see one notification move from loading to success.',
        height: 'min-h-27 sm:min-h-15'
    }
}

export const instant = true

export function generateStaticParams() {
    return npmPackages.map((pkg) => ({ slug: pkg.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const pkg = getDeveloperPackage((await params).slug)
    return pkg?.npmUrl
        ? packageMetadata(pkg, {
              url: `/packages/${pkg.slug}/opengraph-image`,
              alt: `${pkg.name}: ${pkg.tagline}`
          })
        : notFoundMetadata('Package not found')
}

function DemoSection({ pkg }: { pkg: DeveloperPackage }) {
    const demo = demos[pkg.slug]
    if (!demo) return null
    return (
        <>
            <SectionBand />
            <RevealSection className='ps-sec pk' id='demo'>
                <header className='ps-head'>
                    <h2>Live demo</h2>
                    <span className='ps-meta'>runs on this page</span>
                </header>
                <div className='ps-body'>
                    <p className='ps-lead'>{demo.lead}</p>
                    <LazyDemo className={demo.height} name={demo.name}>
                        <p className='font-mono text-[11px] text-muted-foreground'>Loading demo…</p>
                    </LazyDemo>
                </div>
            </RevealSection>
        </>
    )
}

export default async function PackagePage({ params }: Props) {
    const pkg = getDeveloperPackage((await params).slug)
    if (!pkg?.npmUrl) notFound()

    const npm = await getNpmPackage(pkg.packageName)

    return (
        <>
            <script
                type='application/ld+json'
                dangerouslySetInnerHTML={{ __html: packageJsonLd(pkg, npm) }}
            />
            <PageHeader
                lead={pkg.description}
                meta={npm?.version ? `${pkg.packageName} · v${npm.version}` : pkg.packageName}
                title={pkg.name}
                trail={[
                    { href: '/packages', label: 'Packages' },
                    { href: `/packages/${pkg.slug}`, label: pkg.name }
                ]}
            />
            <div className='pk px-6 pb-6'>
                <PackageLinks pkg={pkg} />
            </div>
            <DemoSection pkg={pkg} />
            <SectionBand />
            <RevealSection className='ps-sec pk' id='quick-start'>
                <header className='ps-head'>
                    <h2>Quick start</h2>
                    <span className='ps-meta'>{pkg.tagline}</span>
                </header>
                <div className='ps-body'>
                    <InstallLine
                        command={pkg.install}
                        label={`Copy install command for ${pkg.name}`}
                    />
                    <PackageCode
                        className='mt-4'
                        code={pkg.quickStart}
                        fileName={pkg.quickStartFile}
                    />
                </div>
            </RevealSection>
            <SectionBand />
            <RevealSection className='ps-sec pk' id='api'>
                <header className='ps-head'>
                    <h2>API</h2>
                    <span className='ps-meta'>start with one call</span>
                </header>
                <div className='ps-body'>
                    {pkg.apiIntro ? <p className='ps-lead'>{pkg.apiIntro}</p> : null}
                    <div className='space-y-8'>
                        {pkg.apiExamples.map((example) => (
                            <div key={example.title}>
                                <h3 className='pk-h3'>{example.title}</h3>
                                <p className='mt-1.5 max-w-[58ch] text-[13px] leading-relaxed text-muted-foreground'>
                                    {example.description}
                                </p>
                                <PackageCode
                                    className='mt-3'
                                    code={example.code}
                                    fileName={example.fileName}
                                />
                            </div>
                        ))}
                    </div>
                    <ApiList pkg={pkg} />
                    <ApiDetails pkg={pkg} />
                    <p className='mt-8 text-[13px] text-muted-foreground'>
                        More packages on the{' '}
                        <Link
                            className='text-foreground underline underline-offset-3'
                            href='/packages'
                        >
                            packages overview
                        </Link>
                        .
                    </p>
                </div>
            </RevealSection>
        </>
    )
}
