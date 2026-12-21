import { cacheLife } from 'next/cache'

import { reportUpstream, upstreamFailureLife } from '@/core/utils/upstream'

async function fetchSerif(text: string) {
    const css = await fetch(
        `https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@72,300&text=${encodeURIComponent(text)}`,
        { signal: AbortSignal.timeout(5000) }
    ).then((response) => response.text())
    // Picks the first ttf or otf file URL out of the Google Fonts stylesheet.
    const url = css.match(/src: url\((.+?)\) format\('(?:opentype|truetype)'\)/)?.[1]
    if (!url) throw new Error('font stylesheet has no ttf or otf file')
    const response = await fetch(url, { signal: AbortSignal.timeout(5000) })
    if (!response.ok) throw new Error(`font file request failed with ${response.status}`)
    return response.arrayBuffer()
}

/**
 * @name loadOgSerif
 * @description Loads Newsreader 300 from Google Fonts, subset to the given text, for an `ImageResponse`. The local woff2 files cannot be used because the OG renderer only reads ttf, otf and woff. Cached for good once it loads, or one minute after a failure, which is logged. Returns null on failure so the image falls back to the default font.
 * @example
 * const serif = await loadOgSerif(post.title);
 */
export async function loadOgSerif(text: string) {
    'use cache'
    const font = await fetchSerif(text).catch((error) => reportUpstream('google-fonts', error))
    if (font) cacheLife('max')
    else cacheLife(upstreamFailureLife)
    return font
}
