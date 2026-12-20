import type { Href } from '@/types/semantics'

type ProjectPeek = {
    app: Href
    poster: string
    width: number
    height: number
}

type ProjectLink = {
    label: string
    href: Href
    purpose: string
    peek?: ProjectPeek
}

export const projectLinks: readonly ProjectLink[] = [
    { label: 'Kiekje', href: 'https://remcostoeten.github.io/kiekje/', purpose: 'screen capture' },
    {
        label: 'Dora',
        href: 'https://doradb.app/app',
        purpose: 'databases',
        peek: {
            app: 'https://doradb.app/app?theme=dark&tour=0',
            poster: '/projects/dora.webp',
            width: 840,
            height: 525
        }
    },
    { label: 'Skriuw', href: 'https://skriuw.com/app', purpose: 'notes and headspace' },
    { label: 'Spoar', href: 'https://analytics.remcostoeten.nl', purpose: 'analytics' },
    { label: 'Kuizer', href: 'https://kuizer.app', purpose: 'cleaning disks' }
]

export type FanPlacement = {
    rotate: number
    x: number
    y: number
}

export const projectFanPlacements: readonly FanPlacement[] = [
    { rotate: -14, x: -46, y: 0 },
    { rotate: 0, x: 0, y: -6 },
    { rotate: 14, x: 46, y: 0 }
]

export const musicFanPlacements: readonly FanPlacement[] = [
    { rotate: -12, x: -42, y: 0 },
    { rotate: 0, x: 0, y: -6 },
    { rotate: 12, x: 42, y: 0 }
]
