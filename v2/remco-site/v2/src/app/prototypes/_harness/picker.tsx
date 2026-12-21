'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import './picker.css'

type Props = {
    names: readonly string[]
    current: number
    onPick: (index: number) => void
    onReplay: () => void
}

export function Picker({ names, current, onPick, onReplay }: Props) {
    const [ready, setReady] = useState(false)
    const picker = useRef<HTMLElement>(null)
    const highlight = useRef<HTMLSpanElement>(null)
    const count = names.length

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
            if (number >= 1 && number <= count) onPick(number - 1)
            else if (event.key === 'ArrowRight') onPick((current + 1) % count)
            else if (event.key === 'ArrowLeft') onPick((current - 1 + count) % count)
            else if (event.key === 'r' || event.key === 'R') onReplay()
        }
        addEventListener('keydown', onKey)
        return () => removeEventListener('keydown', onKey)
    }, [count, current, onPick, onReplay])

    return (
        <nav
            aria-label='Prototype variants'
            className='proto-picker'
            data-ready={ready ? '' : undefined}
            ref={picker}
        >
            <span aria-hidden='true' className='proto-picker-highlight' ref={highlight} />
            {names.map((name, index) => (
                <button
                    aria-current={index === current ? 'true' : undefined}
                    className='proto-picker-item'
                    data-active={index === current ? '' : undefined}
                    key={name}
                    onClick={() => onPick(index)}
                    type='button'
                >
                    {name}
                </button>
            ))}
            <span aria-hidden='true' className='proto-picker-divider' />
            <button
                aria-label='Replay animation (R)'
                className='proto-picker-item proto-picker-replay'
                onClick={onReplay}
                type='button'
            >
                ↻
            </button>
        </nav>
    )
}
