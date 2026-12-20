'use client'

import type { ComponentProps } from 'react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import { PageHeader } from '@/core/components/ui/page-header'

import { Balloon } from './balloon'
import { Moth } from './moth'
import { Octopus } from './octopus'
import { Shell } from './shell'
import { Snail } from './snail'
import { Vendor } from './vendor'

import './picker.css'
const variants = [
    { name: 'Moth', View: Moth },
    { name: 'Octopus', View: Octopus },
    { name: 'Balloon', View: Balloon },
    { name: 'Vendor', View: Vendor },
    { name: 'Snail', View: Snail },
    { name: 'Shell', View: Shell }
]
type Props = Omit<ComponentProps<typeof PageHeader>, 'art'> & {
    requested: number
}

export function Harness({ requested, ...header }: Props) {
    const [current, setCurrent] = useState(
        requested >= 1 && requested <= variants.length ? requested - 1 : 0
    )
    const [run, setRun] = useState(0)
    const [ready, setReady] = useState(false)
    const picker = useRef<HTMLElement>(null)
    const highlight = useRef<HTMLSpanElement>(null)
    const { View } = variants[current]

    function replay() {
        setRun((value) => value + 1)
    }

    function pick(index: number) {
        setCurrent(index)
        const url = new URL(location.href)
        url.searchParams.set('v', String(index + 1))
        history.replaceState(null, '', url)
    }

    useLayoutEffect(() => {
        function move() {
            const active = picker.current?.querySelector<HTMLElement>('[data-active]')
            if (!active || !highlight.current) return
            highlight.current.style.width = `${active.offsetWidth}px`
            highlight.current.style.transform = `translateX(${active.offsetLeft}px)`
        }
        move()
        addEventListener('resize', move)
        return () => removeEventListener('resize', move)
    }, [current])

    useEffect(() => {
        let frame = requestAnimationFrame(() => {
            frame = requestAnimationFrame(() => setReady(true))
        })
        return () => cancelAnimationFrame(frame)
    }, [])

    useEffect(() => {
        function onKey(event: KeyboardEvent) {
            if (event.defaultPrevented) return
            const target = event.target
            if (
                target instanceof HTMLElement &&
                (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable)
            )
                return
            if (event.metaKey || event.ctrlKey || event.altKey) return
            const number = Number.parseInt(event.key, 10)
            if (number >= 1 && number <= variants.length) pick(number - 1)
            else if (event.key === 'ArrowRight') pick((current + 1) % variants.length)
            else if (event.key === 'ArrowLeft')
                pick((current - 1 + variants.length) % variants.length)
            else if (event.key === 'r' || event.key === 'R') replay()
        }
        addEventListener('keydown', onKey)
        return () => removeEventListener('keydown', onKey)
    }, [current])

    return (
        <>
            <PageHeader {...header} art={<View key={`${current}-${run}`} />} />
            <nav
                aria-label='Prototype variants'
                className='proto-picker'
                data-ready={ready ? '' : undefined}
                ref={picker}
            >
                <span aria-hidden='true' className='proto-picker-highlight' ref={highlight} />
                {variants.map(({ name }, index) => (
                    <button
                        aria-current={index === current ? 'true' : undefined}
                        className='proto-picker-item'
                        data-active={index === current ? '' : undefined}
                        key={name}
                        onClick={() => pick(index)}
                        type='button'
                    >
                        {name}
                    </button>
                ))}
                <span aria-hidden='true' className='proto-picker-divider' />
                <button
                    aria-label='Replay animation (R)'
                    className='proto-picker-item proto-picker-replay'
                    onClick={replay}
                    type='button'
                >
                    ↻
                </button>
            </nav>
        </>
    )
}
