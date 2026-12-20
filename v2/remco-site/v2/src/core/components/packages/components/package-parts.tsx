import { GithubGlyph } from '@/core/components/home/projects/components/glyphs'
import { CopyButton } from '@/core/components/home/resources/components/copy-button'
import { ExternalLink } from '@/core/components/ui/external-link'
import type { Href } from '@/types/semantics'

import { HighlightedCommand, HighlightedLine } from '../code/highlight'
import type { DeveloperPackage } from '../data/packages'

import '@/core/components/home/resources/styles/resources.css'
import '../styles/packages.css'

type LinkItem = {
    label: string
    href: Href
}

type LinksProps = {
    pkg: DeveloperPackage
    short?: boolean
}

type InstallProps = {
    command: string
    label: string
}

type PackageProps = {
    pkg: DeveloperPackage
}

function packageLinks(pkg: DeveloperPackage, short: boolean): LinkItem[] {
    const links: Array<LinkItem | null> = [
        pkg.docsUrl ? { label: short ? 'Docs' : 'Documentation', href: pkg.docsUrl } : null,
        pkg.npmUrl ? { label: 'npm', href: pkg.npmUrl } : null,
        pkg.registryUrl
            ? { label: short ? 'Registry' : 'Registry item', href: pkg.registryUrl }
            : null,
        pkg.demoUrl && !short ? { label: 'Live demo', href: pkg.demoUrl } : null,
        pkg.sourceUrl ? { label: 'GitHub', href: pkg.sourceUrl } : null
    ]
    return links.filter((link) => link !== null)
}

export function PackageLinks({ pkg, short = false }: LinksProps) {
    return (
        <div className='flex flex-wrap gap-2 text-xs'>
            {packageLinks(pkg, short).map((link) => (
                <ExternalLink href={link.href} key={link.label}>
                    {link.label === 'GitHub' ? <GithubGlyph /> : null}
                    {link.label}
                </ExternalLink>
            ))}
        </div>
    )
}

export function InstallLine({ command, label }: InstallProps) {
    return (
        <div className='rs-cmd'>
            <code>
                <HighlightedCommand command={command} />
            </code>
            <CopyButton command={command} label={label} />
        </div>
    )
}

export function ApiList({ pkg }: PackageProps) {
    if (pkg.api.length === 0) return null
    return (
        <dl className='pk-list mt-6'>
            {pkg.api.map((item) => (
                <div key={item.name}>
                    <dt>{item.name}</dt>
                    <dd>{item.description}</dd>
                </div>
            ))}
        </dl>
    )
}

export function ApiDetails({ pkg }: PackageProps) {
    if (!pkg.apiDetails) return null
    return (
        <div className='mt-8 space-y-7'>
            {pkg.apiDetails.map((item) => (
                <div key={item.name}>
                    <h3 className='pk-h3'>{item.name}</h3>
                    <code className='mt-2 block overflow-x-auto rounded-[3px] border border-[hsl(var(--sh-border))] bg-[hsl(var(--sh-background))] px-3 py-2 font-mono text-xs text-[hsl(var(--sh-text))]'>
                        <HighlightedLine line={item.signature} />
                    </code>
                    <dl className='pk-list mt-2'>
                        {item.arguments.map((argument) => (
                            <div key={argument.name}>
                                <dt>{argument.name}</dt>
                                <dd>{argument.description}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            ))}
        </div>
    )
}
