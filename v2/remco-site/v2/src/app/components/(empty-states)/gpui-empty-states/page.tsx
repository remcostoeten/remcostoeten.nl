import type { ReactNode } from 'react'

import { StaticCode } from '@/core/components/packages/code/static-code'
import { requirePackage } from '@/core/components/packages/data/packages'
import {
    gpuiApi,
    gpuiFaq,
    gpuiIllustrations,
    gpuiLinks,
    gpuiPage,
    gpuiSteps
} from '@/core/components/packages/showcases/gpui/content'
import { GpuiApi } from '@/core/components/packages/showcases/gpui/gpui-api'
import { GpuiFaq } from '@/core/components/packages/showcases/gpui/gpui-faq'
import {
    cargoToml,
    fullExample,
    gpuiVersions,
    installRoute,
    themeExample
} from '@/core/components/packages/showcases/gpui/states'
import { PageTop } from '@/core/components/packages/showcases/wall/page-top'
import { Peek } from '@/core/components/packages/showcases/wall/peek'
import { packageJsonLd } from '@/core/components/packages/utils/package-seo'
import { ExternalLink } from '@/core/components/ui/external-link'
import { RevealSection } from '@/core/components/ui/reveal-section'
import { SectionBand } from '@/core/components/ui/section-band'
import { pageSEO } from '@/core/seo/metadata'

type Props = {
    id: string
    title: string
    meta?: string
    children: ReactNode
}

const pkg = requirePackage('gpui-empty-states')

export const metadata = pageSEO({
    title: gpuiPage.title,
    description: gpuiPage.description,
    path: gpuiPage.path,
    image: {
        url: gpuiPage.image,
        width: 1200,
        height: 630,
        alt: `GPUI Empty States: ${gpuiIllustrations.length} Rust empty state illustrations for GPUI apps`
    }
})

export const instant = true

const faqJsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: gpuiFaq.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: { '@type': 'Answer', text: item.answer }
    }))
}).replace(/</g, '\\u003c')

function Section({ id, title, meta, children }: Props) {
    return (
        <>
            <SectionBand />
            <RevealSection className='ps-sec pk [content-visibility:visible]!' id={id}>
                <header className='ps-head'>
                    <h2>{title}</h2>
                    {meta ? <span className='ps-meta'>{meta}</span> : null}
                </header>
                <div className='ps-body space-y-4'>{children}</div>
            </RevealSection>
        </>
    )
}

export default function GpuiEmptyStatesPage() {
    return (
        <>
            <PageTop />
            <script
                type='application/ld+json'
                dangerouslySetInnerHTML={{
                    __html: packageJsonLd(pkg, null, {
                        description: gpuiPage.description,
                        keywords: gpuiPage.keywords,
                        license: 'https://opensource.org/licenses/MIT',
                        image: gpuiPage.image,
                        dateModified: gpuiPage.updatedAt,
                        sameAs: gpuiLinks
                            .map((link) => link.href)
                            .filter((href) => href.startsWith('https')),
                        runtimePlatform: 'GPUI'
                    })
                }}
            />
            <script type='application/ld+json' dangerouslySetInnerHTML={{ __html: faqJsonLd }} />
            <div className='flex flex-wrap gap-2 px-6 py-6 text-xs'>
                {gpuiLinks.map((link) =>
                    link.href.startsWith('/') ? (
                        <a
                            className='btn gap-1.5 rounded-sm px-2 py-1 text-muted-foreground hover:text-foreground focus-visible:text-foreground active:scale-[0.97]'
                            href={link.href}
                            key={link.href}
                            rel='noopener'
                        >
                            {link.label}
                            <span aria-hidden='true'>→</span>
                        </a>
                    ) : (
                        <ExternalLink href={link.href} key={link.href}>
                            {link.label}
                        </ExternalLink>
                    )
                )}
                <p className='basis-full pt-2 text-[13px] leading-[1.65] text-muted-foreground'>
                    Rust also runs in the browser.{' '}
                    <a
                        className='text-foreground underline decoration-foreground/25 underline-offset-3 transition-colors duration-150 outline-none hover:decoration-foreground focus-visible:decoration-foreground'
                        href='https://skriuw.com/app'
                        rel='noopener'
                        target='_blank'
                    >
                        Skriuw
                    </a>
                    , my notes app, does it with WebAssembly.
                </p>
            </div>

            <Section id='install' title='Install the crate' meta='cargo add'>
                <p className='ps-lead'>
                    Add <code>gpui-empty-states</code> next to GPUI in <code>Cargo.toml</code>. The
                    crate depends on <code>gpui-pre</code> {gpuiVersions.gpui}, the GPUI release
                    that <code>gpui-kit</code> and <code>gpui-component</code> 0.8 use.
                </p>
                <StaticCode contents={cargoToml} lang='toml' name='Cargo.toml' />
                <p className='ps-lead'>
                    Starting from an empty folder, these commands create a project with the crate,
                    GPUI and its platform crate.
                </p>
                <StaticCode contents={installRoute} lang='shellscript' name='Terminal' />
            </Section>

            <Section id='usage' title='How to add an empty state to a GPUI app'>
                <ol className='ps-prose list-decimal pl-5'>
                    {gpuiSteps.map((step) => (
                        <li key={step}>{step}</li>
                    ))}
                </ol>
                <p className='ps-lead'>
                    <code>EmptyState</code> implements <code>RenderOnce</code>, so you return it
                    from <code>render</code> or pass it to <code>.child()</code> like a{' '}
                    <code>div</code>. This view centers a full-page empty state with two actions, a
                    link and two quick guides.
                </p>
                <figure className='overflow-hidden rounded-[3px] border border-(--color-border-subtle) bg-(--color-project-card-inner)'>
                    <img
                        alt='Native GPUI desktop window rendering the gpui-empty-states crate with an animated empty state, action buttons and quick guides'
                        className='block h-auto w-full'
                        decoding='async'
                        height={1075}
                        loading='lazy'
                        src='/gpui-empty-states/gpui-empty-state-window.webp'
                        width={1575}
                    />
                    <figcaption className='border-t border-(--color-border-subtle) px-4 py-2.5 font-mono text-[11px] text-muted-foreground'>
                        Native GPUI desktop window rendering a full-page empty state with actions
                        and quick guides.
                    </figcaption>
                </figure>
                <Peek className='-mx-6 -mb-6' more='View the whole file'>
                    <div className='px-6 pb-6'>
                        <StaticCode contents={fullExample} lang='rust' name='src/projects.rs' />
                    </div>
                </Peek>
            </Section>

            <Section id='theming' title='Match your GPUI theme'>
                <p className='ps-lead'>
                    Without colors the empty state follows the window appearance with a light and a
                    dark palette. Pass your own four colors and the text, the buttons and every face
                    of the illustration are mixed from them. Set a surface when the empty state sits
                    on a card instead of the page.
                </p>
                <StaticCode contents={themeExample} lang='rust' name='src/themed.rs' />
            </Section>

            <Section id='animation' title='Animation in GPUI'>
                <p className='ps-lead'>
                    <code>.animated(true)</code> plays an entrance once: illustration, text and
                    actions fade and lift in 40ms apart.{' '}
                    <code>.entrance(EmptyStateEntrance::Fade)</code> fades them in where they stand.{' '}
                    <code>.looping(..)</code> keeps the illustration moving after that, and{' '}
                    <code>.loop_speed(..)</code> sets how fast. Sheets float, chart bars grow from
                    their base and a key swings on its ring. Records, Projects, Organizations and
                    FileSources move differently for <code>Float</code>, <code>Spread</code> and{' '}
                    <code>Pulse</code>.
                </p>
                <p className='ps-lead'>
                    GPUI snaps images to device pixels, so a looping illustration is drawn as a
                    stack of single-color SVG layers that move with sub-pixel transforms. The window
                    redraws every frame while one is visible. Without looping the illustration is
                    one static image.
                </p>
            </Section>

            <Section id='api' title='The builder API'>
                <Peek className='-mx-6 -mb-6' more={`View all ${gpuiApi.length} methods`}>
                    <div className='px-6 pb-6'>
                        <GpuiApi />
                    </div>
                </Peek>
            </Section>

            <GpuiFaq />
        </>
    )
}
