import type { Metadata, Viewport } from 'next'
import { Figtree } from 'next/font/google'
import localFont from 'next/font/local'

import { SiteAnalytics } from '@/core/components/analytics/components/site-analytics'
import { Footer } from '@/core/components/footer/components/footer'
import { ChromeGate } from '@/core/components/shell/chrome-gate'
import { Shell } from '@/core/components/shell/shell'
import { site } from '@/core/configs/site-config'

import './globals.css'

const figtree = Figtree({ subsets: ['latin'], variable: '--font-figtree' })
const jetbrainsMono = localFont({
    src: './fonts/jetbrains-mono-400-500.woff2',
    weight: '400 500',
    variable: '--font-jetbrains-mono',
    fallback: ['ui-monospace', 'monospace'],
    adjustFontFallback: false
})
const newsreader = localFont({
    src: [
        { path: './fonts/newsreader-300.woff2', weight: '300' },
        { path: './fonts/newsreader-400.woff2', weight: '400' }
    ],
    variable: '--font-newsreader',
    fallback: ['Georgia', 'serif'],
    adjustFontFallback: 'Times New Roman'
})

export const metadata: Metadata = {
    metadataBase: new URL(site.url),
    title: {
        default: site.title,
        template: `%s | ${site.name}`
    },
    description: site.description,
    alternates: {
        types: { 'application/rss+xml': '/rss' }
    },
    applicationName: site.name,
    authors: [{ name: site.name, url: site.url }],
    creator: site.name,
    openGraph: {
        type: 'website',
        locale: 'en_US',
        siteName: site.name,
        title: site.title,
        description: site.description,
        url: '/'
    },
    twitter: {
        card: 'summary_large_image',
        creator: '@remcostoeten',
        title: site.title,
        description: site.description
    }
}

export const viewport: Viewport = {
    themeColor: '#111010',
    colorScheme: 'dark'
}

const themeScript = `try{if(localStorage.getItem("motion")==="paused")document.documentElement.dataset.motion="paused";if(localStorage.getItem("theme")==="light"){var d=document.documentElement;d.classList.remove("dark");d.style.colorScheme="light";document.addEventListener("DOMContentLoaded",function(){document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.content="#ffffff"})})}}catch(e){document.documentElement.classList.add("dark")}`

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
    return (
        <html
            className={`dark ${figtree.variable} ${jetbrainsMono.variable} ${newsreader.variable}`}
            lang='en'
            suppressHydrationWarning
        >
            <head>
                <script dangerouslySetInnerHTML={{ __html: themeScript }} />
            </head>
            <body className='bg-(--color-page-bg) font-sans text-foreground antialiased'>
                <a
                    className='sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-foreground focus:px-4 focus:py-3 focus:text-background'
                    href='#main-content'
                >
                    Skip to content
                </a>
                <ChromeGate bare={children}>
                    <Shell>{children}</Shell>
                    <Footer />
                </ChromeGate>
                <SiteAnalytics />
            </body>
        </html>
    )
}
