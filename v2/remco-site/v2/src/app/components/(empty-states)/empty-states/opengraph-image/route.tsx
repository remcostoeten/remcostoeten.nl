import { cacheLife } from 'next/cache'
import { ImageResponse } from 'next/og'

const size = { width: 1200, height: 630 }

const heading = 'Empty states for React'
const subtitle = '41 animated React empty state blocks · shadcn & Tailwind v4'
const footer = 'remcostoeten.nl/components/empty-states'

async function loadGoogleFont(family: string, weight: number, text: string) {
    'use cache'
    cacheLife('max')
    try {
        const css = await fetch(
            `https://fonts.googleapis.com/css2?family=${family}:wght@${weight}&text=${encodeURIComponent(text)}`
        ).then((response) => response.text())
        const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1]
        if (!url) return null
        const response = await fetch(url)
        return response.ok ? await response.arrayBuffer() : null
    } catch {
        return null
    }
}

export async function GET() {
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
                            fontSize: 96,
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
