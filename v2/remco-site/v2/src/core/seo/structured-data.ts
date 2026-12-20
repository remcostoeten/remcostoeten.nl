import { site } from '@/core/configs/site-config'

/**
 * @name personJsonLd
 * @description Serialises the ProfilePage and Person schema for the home page, escaped for inline script use.
 * @example <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: personJsonLd() }} />
 */
export function personJsonLd() {
    const data = {
        '@context': 'https://schema.org',
        '@type': 'ProfilePage',
        url: site.url,
        mainEntity: {
            '@type': 'Person',
            name: site.name,
            url: site.url,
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
    }
    return JSON.stringify(data).replace(/</g, '\\u003c')
}
