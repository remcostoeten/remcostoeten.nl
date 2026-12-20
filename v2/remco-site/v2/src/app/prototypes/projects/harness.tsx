'use client'

import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'

import { MoreProjects } from '@/core/components/home/projects/components/more-projects'
import { projects } from '@/core/components/home/projects/data/projects-data'

import { Desktop } from './desktop'
import { Detail } from './detail'
import { Index } from './index-list'
import { Playable } from './playable'
import { Reel } from './reel'

import '@/core/components/home/projects/styles/projects.css'
import './picker.css'

const variants = [
    { name: 'Index', View: Index },
    { name: 'Detail', View: Detail },
    { name: 'Desktop', View: Desktop },
    { name: 'Reel', View: Reel },
    { name: 'Playable', View: Playable }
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
    const { View } = variants[current]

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
            <section className='ps-sec' data-shown='' id='projects'>
                <header className='ps-head'>
                    <h2>Projects</h2>
                </header>
                <div className='ps-body'>
                    <p className='ps-lead'>Tools I wanted for myself and built after hours.</p>
                    <Fragment key={`${current}-${run}`}>
                        <View />
                    </Fragment>
                    <MoreProjects offset={projects.length} />
                </div>
            </section>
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
