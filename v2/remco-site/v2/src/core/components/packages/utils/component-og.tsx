import { cacheLife } from 'next/cache'
import { ImageResponse } from 'next/og'

import { reportUpstream, upstreamFailureLife } from '@/core/utils/upstream'

type OgCard = {
    heading: string
    subtitle: string
    footer: string
    headingSize?: number
}

const size = { width: 1200, height: 630 }
const fontTimeoutMs = 5000

async function fetchGoogleFont(family: string, weight: number, text: string) {
    const stylesheet = await fetch(
        `https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&text=${encodeURIComponent(text)}`,
        { signal: AbortSignal.timeout(fontTimeoutMs) }
    )
    if (!stylesheet.ok) throw new Error(`font stylesheet request failed with ${stylesheet.status}`)
    const css = await stylesheet.text()
    // Picks the first ttf or otf file URL out of the Google Fonts stylesheet.
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1]
    if (!url) throw new Error('font stylesheet has no ttf or otf file')
    const response = await fetch(url, { signal: AbortSignal.timeout(fontTimeoutMs) })
    if (!response.ok) throw new Error(`font file request failed with ${response.status}`)
    return response.arrayBuffer()
}

async function loadGoogleFont(family: string, weight: number, text: string) {
    'use cache'
    const font = await fetchGoogleFont(family, weight, text).catch((error) =>
        reportUpstream('google-fonts', error)
    )
    if (font) cacheLife('max')
    else cacheLife(upstreamFailureLife)
    return font
}

/**
 * @name renderComponentOg
 * @description Renders the 1200 by 630 social card of a component or package page: a serif heading, a subtitle and the page address on the dark site background. Falls back to the default font when Google Fonts cannot be reached, and retries the font a minute later.
 * @example
 * export function GET() {
 *     return renderComponentOg({ heading: 'Animated icons for React', subtitle, footer: 'remcostoeten.com/components/animated-icons' })
 * }
 */
export async function renderComponentOg({ heading, subtitle, footer, headingSize = 84 }: OgCard) {
    const [serif, sans] = await Promise.all([
        loadGoogleFont('Newsreader', 300, heading),
        loadGoogleFont('Figtree', 400, `RS/26 ${subtitle} ${footer}`)
    ])

    const fonts = [
        ...(sans
            ? [{ name: 'Figtree', data: sans, style: 'normal' as const, weight: 400 as const }]
            : []),
        ...(serif
            ? [{ name: 'Newsreader', data: serif, style: 'normal' as const, weight: 300 as const }]
            : [])
    ]

    return new ImageResponse(
        <div
            style={{
                position: 'relative',
                display: 'flex',
                width: '100%',
                height: '100%',
                background: '#111010',
                color: '#fafafa',
                fontFamily: sans ? 'Figtree' : 'sans-serif'
            }}
        >
            <div
                style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    background:
                        'radial-gradient(60% 70% at 88% 0%, rgba(255,140,60,0.22), rgba(255,140,60,0.06) 45%, rgba(255,140,60,0) 75%)'
                }}
            />
            <div
                style={{
                    position: 'absolute',
                    top: 0,
                    bottom: 0,
                    left: 96,
                    right: 96,
                    display: 'flex',
                    borderLeft: '1px solid #2b2b2b',
                    borderRight: '1px solid #2b2b2b'
                }}
            />
            <div
                style={{
                    position: 'relative',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    width: '100%',
                    padding: '64px 144px'
                }}
            >
                <div style={{ display: 'flex', fontSize: 22, letterSpacing: 2, color: '#fafafa' }}>
                    RS<span style={{ color: '#737373' }}>/</span>26
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
                    <div
                        style={{
                            display: 'flex',
                            fontFamily: serif ? 'Newsreader' : undefined,
                            fontSize: headingSize,
                            fontWeight: 300,
                            letterSpacing: -2,
                            lineHeight: 1.05
                        }}
                    >
                        {heading}
                    </div>
                    <div style={{ display: 'flex', fontSize: 28, color: '#a3a3a3' }}>
                        {subtitle}
                    </div>
                </div>
                <div style={{ display: 'flex', fontSize: 22, color: '#737373' }}>{footer}</div>
            </div>
        </div>,
        {
            ...size,
            fonts: fonts.length > 0 ? fonts : undefined
        }
    )
}
