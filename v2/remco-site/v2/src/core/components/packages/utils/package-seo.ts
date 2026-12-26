import type { Metadata } from 'next'

import { site } from '@/core/configs/site-config'
import { pageSEO, type SEOImage } from '@/core/seo/metadata'
import { personRef } from '@/core/seo/structured-data'

import {
    packagePath,
    packageSection,
    type DeveloperPackage,
    type NpmPackage
} from '../data/packages'

type SourceCodeExtras = {
    license?: string
    image?: `/${string}`
    dateModified?: string
    sameAs?: readonly string[]
    runtimePlatform?: string
    keywords?: readonly string[]
    description?: string
}

/**
 * @name packageMetadata
 * @description Builds the page metadata for a package page from its data entry.
 * @example export const metadata = packageMetadata(getDeveloperPackage("notifier"));
 */
export function packageMetadata(pkg: DeveloperPackage, image?: SEOImage): Metadata {
    return pageSEO({
        title: pkg.seoTitle ?? `${pkg.name}: ${pkg.tagline.replace(/\.$/, '')}`,
        description: pkg.seoDescription ?? pkg.description,
        path: packagePath(pkg),
        image
    })
}

/**
 * @name packageJsonLd
 * @description Serialises SoftwareSourceCode and BreadcrumbList schema for a package page, escaped for inline script use.
 * @example <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: packageJsonLd(pkg, npm) }} />
 */
export function packageJsonLd(
    pkg: DeveloperPackage,
    npm: NpmPackage | null,
    extras: SourceCodeExtras = {}
) {
    const pageUrl = `${site.url}${packagePath(pkg)}`
    const section = packageSection(pkg)
    const isRust = pkg.install.startsWith('cargo')
    const data = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'SoftwareSourceCode',
                '@id': `${pageUrl}#software`,
                name: pkg.name,
                description:
                    extras.description ?? npm?.description ?? pkg.seoDescription ?? pkg.description,
                url: pageUrl,
                codeRepository: pkg.sourceUrl,
                programmingLanguage: isRust ? 'Rust' : 'TypeScript',
                runtimePlatform: extras.runtimePlatform ?? (isRust ? 'GPUI' : 'React'),
                version: npm?.version,
                license: npm?.license ?? extras.license,
                image: extras.image ? `${site.url}${extras.image}` : undefined,
                dateModified: extras.dateModified,
                sameAs: extras.sameAs ?? [pkg.npmUrl, pkg.registryUrl, pkg.docsUrl].filter(Boolean),
                isAccessibleForFree: true,
                keywords: (extras.keywords ?? pkg.keywords).join(', '),
                author: personRef
            },
            {
                '@type': 'BreadcrumbList',
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: site.url },
                    {
                        '@type': 'ListItem',
                        position: 2,
                        name: section.name,
                        item: `${site.url}${section.path}`
                    },
                    { '@type': 'ListItem', position: 3, name: pkg.name, item: pageUrl }
                ]
            }
        ]
    }
    return JSON.stringify(data).replace(/</g, '\\u003c')
}
