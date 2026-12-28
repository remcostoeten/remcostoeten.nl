'use client'

import { lazy, startTransition, Suspense, useEffect, useState, type ComponentType } from 'react'

import { noop } from '@/core/utils/noop'
import { whenIdle } from '@/core/utils/when-idle'

const IDLE_MS = 1000

async function loadSkriuw() {
    const { SkriuwScene } = await import('./skriuw')
    return { default: SkriuwScene }
}

async function loadDora() {
    const { DoraScene } = await import('./dora')
    return { default: DoraScene }
}

async function loadSpoar() {
    const { SpoarScene } = await import('./spoar')
    return { default: SpoarScene }
}

async function loadKiekje() {
    const { KiekjeScene } = await import('./kiekje')
    return { default: KiekjeScene }
}

async function loadKuizer() {
    const { KuizerScene } = await import('./kuizer')
    return { default: KuizerScene }
}

const loaders: Record<string, () => Promise<{ default: ComponentType }>> = {
    skriuw: loadSkriuw,
    dora: loadDora,
    spoar: loadSpoar,
    kiekje: loadKiekje,
    kuizer: loadKuizer
}

function Blank() {
    return null
}

const scenes = Object.fromEntries(
    Object.entries(loaders).map(([slug, load]) => [
        slug,
        lazy(() => load().catch(() => ({ default: Blank })))
    ])
)

let queue = Promise.resolve()

function idle() {
    return new Promise<void>((resolve) => {
        whenIdle(resolve, IDLE_MS)
    })
}

type Props = {
    slug: string
}

/**
 * @name TileScene
 * @description The moving part of a project tile. The scenes download and mount one by one once the page is idle, so they count towards neither the first load nor a later scroll. When a download fails, the tile keeps its background.
 * @example <TileScene slug='dora' />
 */
export function TileScene({ slug }: Props) {
    const [ready, setReady] = useState(false)
    const Scene = scenes[slug]

    useEffect(() => {
        let left = false
        queue = queue
            .then(idle)
            .then(() => (left ? undefined : loaders[slug]?.()))
            .then(idle)
            .then(() => {
                if (!left) startTransition(() => setReady(true))
            })
            .catch(noop)
        return () => {
            left = true
        }
    }, [slug])

    return (
        <svg
            aria-hidden='true'
            className='ob relative block size-full will-change-transform'
            viewBox='-140 -118 280 220'
        >
            {ready && Scene ? (
                <Suspense fallback={null}>
                    <g className='transition-opacity duration-300 ease-out starting:opacity-0'>
                        <Scene />
                    </g>
                </Suspense>
            ) : null}
        </svg>
    )
}
