import { TOOLS } from '@/core/components/tools/constants/tools'
import { ToolsHub } from '@/core/components/tools/hub/tools-hub'
import { PageHeader } from '@/core/components/ui/page-header'
import { SectionBand } from '@/core/components/ui/section-band'
import { pageSEO } from '@/core/seo/metadata'
import { breadcrumbJsonLd, toolListJsonLd } from '@/core/seo/tool-structured-data'

export const metadata = pageSEO({
    title: 'Free browser tools for text, maps and media',
    description:
        'Small browser tools by Remco Stoeten: find and replace, diff checker, JSON formatter, SVG to React, link extractor, map tools and HEIC, GIF and video converters. Everything runs on your device.',
    path: '/tools'
})

export default function ToolsPage() {
    return (
        <>
            <script
                dangerouslySetInnerHTML={{
                    __html: breadcrumbJsonLd([
                        { name: 'Home', path: '/' },
                        { name: 'Tools', path: '/tools' }
                    ])
                }}
                type='application/ld+json'
            />
            <script
                dangerouslySetInnerHTML={{
                    __html: toolListJsonLd(
                        TOOLS.map((tool) => ({ name: tool.name, slug: tool.slug }))
                    )
                }}
                type='application/ld+json'
            />
            <PageHeader
                lead='Utilities I built because I kept needing them. They run in your browser, so the text, photos and videos you put in stay on your device. The map tools only send what they need to look up an address.'
                meta={`${TOOLS.length} tools`}
                title='Tools'
                trail={[{ href: '/tools', label: 'Tools' }]}
            />
            <SectionBand />
            <section aria-labelledby='all-tools' className='ps-sec' data-shown=''>
                <header className='ps-head'>
                    <h2 id='all-tools'>All tools</h2>
                    <span className='ps-meta'>Text, maps, media</span>
                </header>
                <div className='ps-body'>
                    <ToolsHub />
                </div>
            </section>
        </>
    )
}
