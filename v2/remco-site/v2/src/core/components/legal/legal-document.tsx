import Link from 'next/link'

import { PageHeader } from '@/core/components/ui/page-header'
import { SectionBand } from '@/core/components/ui/section-band'

import { LegalLanguageSwitch } from './legal-language'

type LegalBlock = {
    heading?: string
    paragraphs?: readonly string[]
    list?: readonly string[]
    after?: readonly string[]
    extra?: React.ReactNode
}

export type LegalCopy = {
    path: `/${string}`
    title: string
    updatedLabel: string
    updated: string
    lead: string
    related: { href: `/${string}`; label: string; lead: string }
    sections: readonly { title: string; blocks: readonly LegalBlock[] }[]
}

type Props = {
    copy: LegalCopy
}

function Block({ heading, paragraphs = [], list = [], after = [], extra }: LegalBlock) {
    return (
        <>
            {heading ? <h3>{heading}</h3> : null}
            {paragraphs.map((text) => (
                <p key={text}>{text}</p>
            ))}
            {list.length > 0 ? (
                <ul>
                    {list.map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                </ul>
            ) : null}
            {after.map((text) => (
                <p key={text}>{text}</p>
            ))}
            {extra}
        </>
    )
}

export function LegalDocument({ copy }: Props) {
    return (
        <>
            <PageHeader
                lead={copy.lead}
                meta={
                    <span className='inline-flex items-center gap-3'>
                        <span>
                            {copy.updatedLabel} {copy.updated}
                        </span>
                        <LegalLanguageSwitch />
                    </span>
                }
                title={copy.title}
                trail={[{ href: copy.path, label: copy.title }]}
            />
            <SectionBand />
            <section className='ps-sec' data-shown=''>
                <div className='ps-body'>
                    <div className='ps-prose'>
                        {copy.sections.map((section) => (
                            <section className='space-y-[1.1em]' key={section.title}>
                                <h2>{section.title}</h2>
                                {section.blocks.map((block, index) => (
                                    <Block key={block.heading ?? index} {...block} />
                                ))}
                            </section>
                        ))}
                    </div>
                </div>
            </section>
            <SectionBand />
            <section className='ps-sec' data-shown=''>
                <div className='ps-body'>
                    <Link className='ps-card block max-w-md outline-none' href={copy.related.href}>
                        <span className='ps-card-in block px-4 py-3'>
                            <span className='block text-sm text-foreground'>
                                {copy.related.label}
                            </span>
                            <span className='mt-1 block text-[13px] text-muted-foreground'>
                                {copy.related.lead}
                            </span>
                        </span>
                    </Link>
                </div>
            </section>
        </>
    )
}
