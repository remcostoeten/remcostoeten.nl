'use client'

import { useEffect, useRef, useState, type ImgHTMLAttributes } from 'react'

import type { Href } from '@/types/semantics'

import type { FanStyle } from '../utils/fan-style'

const INTENT_MS = 120
const ROOM_ABOVE = 312
const above: FanStyle = { '--r': '0deg', '--x': '0px', '--y': '-6px' }
const below: FanStyle = {
    '--r': '0deg',
    '--x': '0px',
    '--y': 'calc(100% + 6px)',
    transformOrigin: 'top'
}

function lacksRoomAbove(link: HTMLElement) {
    return link.getBoundingClientRect().top < ROOM_ABOVE
}

type Props = {
    app: Href
    className: string
    href: Href
    label: string
    poster: ImgHTMLAttributes<HTMLImageElement>
}

export function AppPeek({ app, className, href, label, poster }: Props) {
    const [armed, setArmed] = useState(false)
    const [live, setLive] = useState(false)
    const [flipped, setFlipped] = useState(false)
    const intentRef = useRef(0)

    useEffect(() => () => clearTimeout(intentRef.current), [])

    return (
        <span className='fan-trigger relative inline'>
            <a
                className={className}
                href={href}
                onFocus={(event) => {
                    if (!event.currentTarget.matches(':focus-visible')) return
                    setFlipped(lacksRoomAbove(event.currentTarget))
                    setArmed(true)
                }}
                onPointerEnter={(event) => {
                    if (event.pointerType !== 'mouse') return
                    setFlipped(lacksRoomAbove(event.currentTarget))
                    intentRef.current = window.setTimeout(() => setArmed(true), INTENT_MS)
                }}
                onPointerLeave={() => clearTimeout(intentRef.current)}
                rel='noopener'
                target='_blank'
            >
                {label}
            </a>
            <span
                aria-hidden='true'
                className='pointer-events-none absolute bottom-full left-1/2 z-30 mb-3 -translate-x-1/2 data-[flipped]:top-full data-[flipped]:bottom-auto data-[flipped]:mt-3 data-[flipped]:mb-0'
                data-flipped={flipped ? '' : undefined}
                inert
            >
                {armed ? (
                    <span
                        className='fan-card h-60! w-96! bg-(--color-project-card-inner)'
                        style={flipped ? below : above}
                    >
                        <img
                            {...poster}
                            alt=''
                            className='absolute inset-0 size-full object-cover object-top-left'
                        />
                        <iframe
                            className='absolute top-0 left-0 h-200 w-320 max-w-none origin-top-left scale-30 border-0 opacity-0 transition-opacity duration-300 ease-out data-[live]:opacity-100'
                            data-live={live ? '' : undefined}
                            onLoad={() => setLive(true)}
                            referrerPolicy='no-referrer'
                            sandbox='allow-scripts allow-same-origin'
                            src={app}
                            tabIndex={-1}
                            title={`${label} live preview`}
                        />
                    </span>
                ) : null}
            </span>
        </span>
    )
}
