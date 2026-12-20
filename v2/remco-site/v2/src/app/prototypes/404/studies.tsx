'use client'

import Link from 'next/link'
import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { PageHeader } from '@/core/components/ui/page-header'

import { Angler } from './angler/angler'
import { NotFoundHero } from './angler/hero'
import { Iris } from './iris'
import { Scatter } from './scatter'

import './picker.css'

const variants = [
    { name: 'Iris', View: Iris, hero: false },
    { name: 'Scatter', View: Scatter, hero: false },
    { name: 'Angler', View: Angler, hero: true }
]

type Props = {
    requested: number
}

export function Harness({ requested }: Props) {
    const [current, setCurrent] = useState(
        requested >= 1 && requested <= variants.length ? requested - 1 : 0
    )
    const [run, setRun] = useState(0)
    const [ready, setReady] = useState(false)
    const picker = useRef<HTMLElement>(null)
    const highlight = useRef<HTMLSpanElement>(null)
    const { View, hero } = variants[current]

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
            else if (event.key === 'r' || event.key === 'R') setRun((value) => value + 1)
        }
        addEventListener('keydown', onKey)
        return () => removeEventListener('keydown', onKey)
    }, [current])

    return (
        <>
            {hero ? (
                <NotFoundHero art={<View key={run} />} />
            ) : (
                <>
                    <PageHeader
                        title='Page not found'
                        meta='404'
                        trail={[{ href: '/404', label: 'Not found' }]}
                    />
                    <section className='border-y border-border bg-(--color-page-bg) text-foreground'>
                        <Fragment key={`${current}-${run}`}>
                            <View />
                        </Fragment>
                    </section>
                    <nav
                        aria-label='Other destinations'
                        className='flex flex-wrap items-center gap-5 px-6 pt-5 pb-24 text-sm'
                    >
                        {['Home', 'Blog', 'Tools', 'About'].map((name, i) => (
                            <Link
                                key={name}
                                className='py-2 text-muted-foreground first:mr-auto first:text-foreground hover:text-foreground hover:underline'
                                href={i ? '/' + name.toLowerCase() : '/'}
                            >
                                {i ? name + ' ↗' : '← Back home'}
                            </Link>
                        ))}
                    </nav>
                </>
            )}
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
                    onClick={() => setRun((value) => value + 1)}
                    type='button'
                >
                    ↻
                </button>
            </nav>
        </>
    )
}
