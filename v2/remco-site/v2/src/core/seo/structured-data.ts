import { site } from '@/core/configs/site-config'

const personId = `${site.url}/#person`

export const personRef = { '@type': 'Person', '@id': personId, name: site.name, url: site.url }

/**
 * @name personJsonLd
 * @description Serialises the WebSite, ProfilePage and Person graph for a page about the site owner, escaped for inline script use.
 * @example <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personJsonLd('/about') }} />
 */
export function personJsonLd(path: '/' | '/about' = '/') {
    const data = {
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'WebSite',
                '@id': `${site.url}/#website`,
                name: site.name,
                alternateName: ['remcostoeten', site.domain],
                url: site.url,
                inLanguage: 'en',
                publisher: { '@id': personId }
            },
            {
                '@type': 'ProfilePage',
                url: new URL(path, site.url).toString(),
                isPartOf: { '@id': `${site.url}/#website` },
                mainEntity: { '@id': personId }
            },
            {
                ...personRef,
                givenName: 'Remco',
                familyName: 'Stoeten',
                alternateName: 'remcostoeten',
                image: `${site.url}/about/remco-stoeten.webp`,
                jobTitle: site.jobTitle,
                description: site.description,
                nationality: { '@type': 'Country', name: 'Netherlands' },
                knowsAbout: [
                    'Front-end development',
                    'TypeScript',
                    'React',
                    'Rust',
                    'Accessibility',
                    'UX'
                ],
                worksFor: { '@type': 'Organization', name: 'NextGen Automotive Group' },
                sameAs: site.profiles
            }
        ]
    }
    return JSON.stringify(data).replace(/</g, '\\u003c')
}
