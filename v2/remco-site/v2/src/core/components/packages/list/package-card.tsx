import Link from 'next/link'
import type { ReactNode } from 'react'

import { EmptyStateStage } from '@/core/components/home/resources/components/empty-state-stage'
import { IconStage } from '@/core/components/home/resources/components/icon-stage'

import { InstallLine } from '../code/install-line'
import { PackageLinks } from '../components/package-parts'
import { packagePath, type DeveloperPackage } from '../data/packages'
import { GpuiStage } from './gpui-stage'
import { PackagePlate } from './package-plate'

type Props = {
    pkg: DeveloperPackage
    version: string | null
    downloads: number | null
}

const downloadFormat = new Intl.NumberFormat('en', { notation: 'compact' })

function CardStage({ pkg }: { pkg: DeveloperPackage }): ReactNode {
    if (pkg.slug === 'empty-states') return <EmptyStateStage href={packagePath(pkg)} />
    if (pkg.slug === 'animated-icons') return <IconStage href={packagePath(pkg)} />
    if (pkg.slug === 'gpui-empty-states') return <GpuiStage href={packagePath(pkg)} />
    return (
        <Link
            aria-hidden='true'
            className='pk-stage z-2 block'
            href={packagePath(pkg)}
            prefetch={false}
            tabIndex={-1}
        >
            <PackagePlate slug={pkg.slug} />
        </Link>
    )
}

export function PackageCard({ pkg, version, downloads }: Props) {
    return (
        <article className='group ps-card'>
            <i aria-hidden='true' className='ps-marks' />
            <div className='ps-card-in pk-card-in'>
                <CardStage pkg={pkg} />
                <div className='pk-body'>
                    <h3 className='pk-title'>
                        <Link
                            className='transition-colors outline-none after:absolute after:inset-0 after:z-1 hover:text-foreground focus-visible:underline'
                            href={packagePath(pkg)}
                            prefetch
                        >
                            {pkg.name}
                        </Link>
                        {version ? <span className='pk-badge'>v{version}</span> : null}
                    </h3>
                    <p className='pk-desc'>{pkg.tagline}</p>
                    <div className='relative z-1 mt-3'>
                        <InstallLine
                            command={pkg.install}
                            label={`Copy install command for ${pkg.name}`}
                        />
                    </div>
                    <div className='pk-foot'>
                        <div className='flex flex-wrap gap-2 text-xs [&_a]:relative [&_a]:z-1'>
                            <Link
                                className='btn gap-1.5 rounded-sm px-2 py-1 text-foreground active:scale-[0.97]'
                                href={packagePath(pkg)}
                                prefetch
                            >
                                Details
                                <span className='sr-only'> about {pkg.name}</span>
                            </Link>
                            <PackageLinks pkg={pkg} short />
                        </div>
                        {downloads !== null ? (
                            <span className='pk-meta'>
                                <b>{downloadFormat.format(downloads)}</b> downloads/wk
                            </span>
                        ) : null}
                    </div>
                </div>
            </div>
        </article>
    )
}
