'use client'

import { useRef } from 'react'

import { HEIGHT, WIDTH } from '@/core/components/blog/data/portrait-scene'
import { usePlate, type PlateLoader } from '@/core/components/blog/hooks/use-plate'
import { useInView } from '@/core/hooks/use-in-view'
import { cn } from '@/core/utils/cn'

const plates: Record<string, PlateLoader> = {
    analytics: () => import('@/core/components/blog/utils/plate/subjects/package-cards/spoar'),
    'auth-drawer': () =>
        import('@/core/components/blog/utils/plate/subjects/package-cards/auth-drawer'),
    'use-shortcut': () =>
        import('@/core/components/blog/utils/plate/subjects/package-cards/use-shortcut'),
    notifier: () => import('@/core/components/blog/utils/plate/subjects/package-cards/notifier')
}

type Props = {
    slug: string
}

export function PackagePlate({ slug }: Props) {
    const ref = useRef<HTMLCanvasElement>(null)
    const near = useInView(ref, { rootMargin: '400px 0px', once: true })
    const ready = usePlate(ref, near ? (plates[slug] ?? null) : null)

    return (
        <canvas
            className={cn(
                'absolute top-0 left-1/2 block h-full w-auto max-w-none -translate-x-1/2 font-mono select-none',
                '[:root:not(.dark)_&]:hue-rotate-180 [:root:not(.dark)_&]:invert',
                'transition-opacity duration-700 ease-out',
                ready ? 'opacity-100' : 'opacity-0'
            )}
            height={HEIGHT}
            ref={ref}
            width={WIDTH}
        />
    )
}
