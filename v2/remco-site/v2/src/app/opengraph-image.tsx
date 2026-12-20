import { cacheLife } from 'next/cache'
import { ImageResponse } from 'next/og'

import { site } from '@/core/configs/site-config'

export const alt = `${site.name}, ${site.jobTitle.toLowerCase()} from the Netherlands`
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const role = 'Software engineer · Front-end for SaaS, gov tech and automotive'

async function loadSerif(text: string) {
    'use cache'
    cacheLife('max')
    try {
        const css = await fetch(
            `https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@72,300&text=${encodeURIComponent(text)}`
        ).then((response) => response.text())
        // Picks the first ttf or otf file URL out of the Google Fonts stylesheet.
        const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1]
        if (!url) return null
        const response = await fetch(url)
        return response.ok ? await response.arrayBuffer() : null
    } catch {
        return null
    }
}

export default async function Image() {
    const serif = await loadSerif(site.name)

    return new ImageResponse(
        <div
            style={{
                position: 'relative',
                display: 'flex',
                width: '100%',
                height: '100%',
                background: '#111010',
                color: '#fafafa'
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
                            fontSize: 112,
                            fontWeight: 300,
                            letterSpacing: -2,
                            lineHeight: 1
                        }}
                    >
                        {site.name}
                    </div>
                    <div style={{ display: 'flex', fontSize: 30, color: '#a3a3a3' }}>{role}</div>
                </div>
                <div style={{ display: 'flex', fontSize: 22, color: '#737373' }}>
                    remcostoeten.nl
                </div>
            </div>
        </div>,
        {
            ...size,
            fonts: serif
                ? [{ name: 'Newsreader', data: serif, style: 'normal', weight: 300 }]
                : undefined
        }
    )
}
