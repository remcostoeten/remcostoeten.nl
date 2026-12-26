'use client'

import { useEffect, useRef, type ComponentType, type ReactNode } from 'react'

import {
    playIcon,
    type AnimatedIconProps
} from '@/core/components/packages/animated-icons/icon-frame'
import { AnimatedCoffeeIcon } from '@/core/components/packages/animated-icons/icons/coffee'
import { AnimatedCompassIcon } from '@/core/components/packages/animated-icons/icons/compass'
import { AnimatedCradleIcon } from '@/core/components/packages/animated-icons/icons/cradle'
import { AnimatedFingerprintIcon } from '@/core/components/packages/animated-icons/icons/fingerprint'
import { AnimatedFlaskIcon } from '@/core/components/packages/animated-icons/icons/flask'
import { AnimatedPlanetIcon } from '@/core/components/packages/animated-icons/icons/planet'
import { AnimatedRouteIcon } from '@/core/components/packages/animated-icons/icons/route'
import { AnimatedVoiceIcon } from '@/core/components/packages/animated-icons/icons/voice'
import { AnimatedWavesIcon } from '@/core/components/packages/animated-icons/icons/waves'
import { openParam } from '@/core/components/packages/showcases/wall/wall-order'
import { IntentLink } from '@/core/components/ui/intent-link'
import { useInView } from '@/core/hooks/use-in-view'
import { useReducedMotion } from '@/core/hooks/use-reduced-motion'

type StageIcon =
    | { name: string; body: ReactNode }
    | { name: string; Icon: ComponentType<AnimatedIconProps> }

const drawnRun = 900

const icons: readonly StageIcon[] = [
    {
        name: 'bell',
        body: (
            <g className='a-bell'>
                <path d='M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9' />
                <path d='M10.3 21a1.94 1.94 0 0 0 3.4 0' />
            </g>
        )
    },
    { name: 'planet', Icon: AnimatedPlanetIcon },
    {
        name: 'trash',
        body: (
            <>
                <g className='a-lid'>
                    <path d='M3 6h18' />
                    <path d='M8 6V4h8v2' />
                </g>
                <path d='m19 6-1 14H6L5 6' />
            </>
        )
    },
    { name: 'waves', Icon: AnimatedWavesIcon },
    {
        name: 'copy',
        body: (
            <>
                <path d='M4 16V6a2 2 0 0 1 2-2h10' />
                <rect className='a-front' x='8' y='8' width='12' height='12' rx='2' />
            </>
        )
    },
    { name: 'cradle', Icon: AnimatedCradleIcon },
    {
        name: 'search',
        body: (
            <g className='a-lens'>
                <circle cx='11' cy='11' r='7' />
                <path d='m21 21-4.3-4.3' />
            </g>
        )
    },
    { name: 'flask', Icon: AnimatedFlaskIcon },
    {
        name: 'heart',
        body: (
            <path
                className='a-heart'
                d='M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z'
            />
        )
    },
    { name: 'route', Icon: AnimatedRouteIcon },
    {
        name: 'send',
        body: (
            <g className='a-send'>
                <path d='m22 2-7 20-4-9-9-4Z' />
                <path d='M22 2 11 13' />
            </g>
        )
    },
    { name: 'fingerprint', Icon: AnimatedFingerprintIcon },
    {
        name: 'refresh',
        body: (
            <g className='a-spin'>
                <path d='M21 12a9 9 0 1 1-3-6.7L21 8' />
                <path d='M21 3v5h-5' />
            </g>
        )
    },
    { name: 'compass', Icon: AnimatedCompassIcon },
    {
        name: 'check',
        body: (
            <>
                <circle cx='12' cy='12' r='9' />
                <path className='a-tick' pathLength={1} d='m8 12 3 3 5-6' />
            </>
        )
    },
    { name: 'coffee', Icon: AnimatedCoffeeIcon },
    { name: 'voice', Icon: AnimatedVoiceIcon }
]

const rows = [icons.slice(0, 9), icons.slice(9)]

type Props = {
    href: `/${string}`
}

function reveal(tile: HTMLElement, reverse: boolean) {
    const set = tile.parentElement
    const row = set?.parentElement
    if (!set || !row) return
    const shift = tile.offsetLeft + tile.offsetWidth / 2 - row.clientWidth / 2
    const progress = Math.max(0, shift) / set.offsetWidth
    for (const animation of Array.from(row.children).flatMap((child) => child.getAnimations())) {
        const duration = Number(animation.effect?.getTiming().duration)
        animation.currentTime = reverse
            ? Math.min(duration - 1, (1 - progress) * duration)
            : progress * duration
    }
}

export function IconStage({ href }: Props) {
    const gridRef = useRef<HTMLDivElement>(null)
    const labelRef = useRef<HTMLSpanElement>(null)
    const cellsRef = useRef<(HTMLSpanElement | null)[]>([])
    const stopTimersRef = useRef(new Map<HTMLElement, number>())
    const inView = useInView(gridRef, { threshold: 0.2 })
    const reduced = useReducedMotion()

    function play(cell: HTMLElement | null, name: string) {
        if (!cell) return drawnRun
        cell.removeAttribute('data-play')
        void cell.offsetWidth
        cell.setAttribute('data-play', '')
        if (labelRef.current) labelRef.current.textContent = name
        const icon = cell.querySelector<SVGSVGElement>('.animated-icon')
        let run = drawnRun
        if (icon) {
            playIcon(icon)
            const ends = icon
                .getAnimations({ subtree: true })
                .map((animation) => Number(animation.effect?.getComputedTiming().endTime ?? 0))
            run = Math.max(drawnRun, ...ends)
        }
        clearTimeout(stopTimersRef.current.get(cell))
        stopTimersRef.current.set(
            cell,
            window.setTimeout(() => cell.removeAttribute('data-play'), run)
        )
        return run
    }

    function onPointerEnter(cell: HTMLElement, name: string) {
        if (reduced || !matchMedia('(hover: hover) and (pointer: fine)').matches) return
        play(cell, name)
    }

    useEffect(() => {
        if (reduced || !inView) return
        let index = 0
        let timer = window.setTimeout(step, drawnRun)
        function step() {
            const run = play(cellsRef.current[index], icons[index].name)
            index = (index + 1) % icons.length
            timer = window.setTimeout(step, run)
        }
        return () => clearTimeout(timer)
    }, [inView, reduced])

    useEffect(() => {
        const timers = stopTimersRef.current
        return () => timers.forEach((timer) => clearTimeout(timer))
    }, [])

    return (
        <div className='rs-stage'>
            <span ref={labelRef} aria-hidden='true' className='rs-tag'>
                {icons[0].name}
            </span>
            <div ref={gridRef} className='ai' data-live={inView ? '' : undefined}>
                {rows.map((row, rowIndex) => (
                    <div key={row[0].name} className='ai-row'>
                        {[false, true].map((copy) => (
                            <div
                                key={String(copy)}
                                aria-hidden={copy || undefined}
                                className='ai-set'
                            >
                                {row.map((icon) => (
                                    <span
                                        key={icon.name}
                                        data-tip={icon.name}
                                        ref={(node) => {
                                            if (!copy) cellsRef.current[icons.indexOf(icon)] = node
                                        }}
                                        onFocus={(event) => {
                                            if (!event.target.matches(':focus-visible')) return
                                            reveal(event.currentTarget, rowIndex === 1)
                                            if (!reduced) play(event.currentTarget, icon.name)
                                        }}
                                        onPointerEnter={(event) =>
                                            onPointerEnter(event.currentTarget, icon.name)
                                        }
                                    >
                                        {'Icon' in icon ? (
                                            <icon.Icon size={18} strokeWidth={1.75} />
                                        ) : (
                                            <svg
                                                viewBox='0 0 24 24'
                                                fill='none'
                                                stroke='currentColor'
                                                strokeWidth='1.75'
                                                strokeLinecap='round'
                                                strokeLinejoin='round'
                                                aria-hidden='true'
                                            >
                                                {icon.body}
                                            </svg>
                                        )}
                                        <IntentLink
                                            aria-label={`Open the ${icon.name} icon`}
                                            className='absolute inset-0 rounded-[inherit] outline-none'
                                            href={`${href}?${openParam}=${icon.name}`}
                                            tabIndex={copy ? -1 : undefined}
                                        />
                                    </span>
                                ))}
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    )
}
