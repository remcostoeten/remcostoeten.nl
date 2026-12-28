import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getToolSeoContent } from '@/core/components/tools/constants/tool-seo'
import {
    getToolBySlug,
    isToolSlug,
    TOOL_CATEGORY_LABELS,
    TOOLS
} from '@/core/components/tools/constants/tools'
import { RelatedTools } from '@/core/components/tools/hub/related-tools'
import { ToolGuide } from '@/core/components/tools/hub/tool-guide'
import { ToolQuickNav } from '@/core/components/tools/hub/tool-quick-nav'
import { ToolIsland } from '@/core/components/tools/tool-island'
import { PageHeader } from '@/core/components/ui/page-header'
import { SectionBand } from '@/core/components/ui/section-band'
import { notFoundMetadata, pageSEO } from '@/core/seo/metadata'
import { breadcrumbJsonLd, faqJsonLd, toolJsonLd } from '@/core/seo/tool-structured-data'

type Props = {
    params: Promise<{ slug: string }>
}

export function generateStaticParams() {
    return TOOLS.map((tool) => ({ slug: tool.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { slug } = await params
    if (!isToolSlug(slug)) return notFoundMetadata('Tool not found')
    const seo = getToolSeoContent(slug)
    return pageSEO({
        title: seo.metaTitle,
        description: seo.metaDescription,
        path: `/tools/${slug}`
    })
}

export default async function ToolPage({ params }: Props) {
    const { slug } = await params
    const tool = getToolBySlug(slug)
    if (!tool || !isToolSlug(slug)) notFound()
    const seo = getToolSeoContent(slug)

    return (
        <>
            <script
                dangerouslySetInnerHTML={{
                    __html: toolJsonLd({
                        name: tool.name,
                        description: seo.metaDescription,
                        slug,
                        category: tool.category,
                        updatedAt: tool.updatedAt,
                        featureList: seo.highlights
                    })
                }}
                type='application/ld+json'
            />
            <script
                dangerouslySetInnerHTML={{
                    __html: breadcrumbJsonLd([
                        { name: 'Home', path: '/' },
                        { name: 'Tools', path: '/tools' },
                        { name: tool.name, path: `/tools/${slug}` }
                    ])
                }}
                type='application/ld+json'
            />
            <script
                dangerouslySetInnerHTML={{ __html: faqJsonLd(seo.faqs) }}
                type='application/ld+json'
            />
            <PageHeader
                lead={tool.description}
                meta={TOOL_CATEGORY_LABELS[tool.category]}
                title={tool.name}
                trail={[
                    { href: '/tools', label: 'Tools' },
                    { href: `/tools/${slug}`, label: tool.name }
                ]}
            />
            <SectionBand />
            <section aria-label={tool.name} className='ps-sec' data-spoar-block=''>
                <div className='ps-body @container'>
                    <ToolIsland slug={slug} />
                </div>
            </section>
            <section aria-labelledby='related-tools' className='ps-sec' data-shown=''>
                <header className='ps-head'>
                    <h2 id='related-tools'>Related tools</h2>
                </header>
                <div className='ps-body @container'>
                    <RelatedTools slug={slug} />
                </div>
            </section>
            <SectionBand />
            <ToolGuide content={seo} name={tool.name} />
            <SectionBand />
            <section aria-labelledby='more-tools' className='ps-sec' data-shown=''>
                <header className='ps-head'>
                    <h2 id='more-tools'>More tools</h2>
                    <span className='ps-meta'>{TOOLS.length} in total</span>
                </header>
                <div className='ps-body'>
                    <ToolQuickNav currentSlug={slug} />
                </div>
            </section>
        </>
    )
}
