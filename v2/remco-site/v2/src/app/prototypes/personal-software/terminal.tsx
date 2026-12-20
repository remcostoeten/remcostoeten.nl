'use client'

import type { CSSProperties } from 'react'
import { useEffect, useState } from 'react'

type Unit = {
    name: string
    state: 'running' | 'idle'
    memory: string
    note: (tick: number) => string
}

const units: Unit[] = [
    {
        name: 'waaier.service',
        state: 'running',
        memory: '4.1M',
        note: (tick) => `gpu ${52 + ((tick * 7) % 9)}%  pump left alone`
    },
    {
        name: 'kiekje.service',
        state: 'idle',
        memory: '18M',
        note: () => 'last grab 23:41, 2 regions'
    },
    {
        name: 'phonedrop.service',
        state: 'running',
        memory: '26M',
        note: (tick) => `webrtc ${28 + (tick % 3)} fps  blur boxes 1`
    },
    {
        name: 'kearn.service',
        state: 'running',
        memory: '31M',
        note: () => 'zoom65  meta → alt'
    },
    {
        name: 'epicctl',
        state: 'running',
        memory: '12M',
        note: (tick) => `wave 3/5  ${4 + (tick % 4)} agents busy`
    }
]

const columns = 'grid grid-cols-[minmax(0,1.4fr)_5.5rem_3.5rem_3.5rem_minmax(0,2fr)] gap-x-4'

/**
 * @name Terminal
 * @description Hero variant: the tools from the post as a live unit listing where every row has one user.
 * @example <Terminal />
 */
export function Terminal() {
    const [tick, setTick] = useState(0)

    useEffect(() => {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const timer = setInterval(() => setTick((value) => value + 1), 1400)
        return () => clearInterval(timer)
    }, [])

    return (
        <div
            aria-hidden='true'
            className='psx absolute inset-0 overflow-hidden px-6 pt-2 font-mono text-[11px]/6 text-muted-foreground md:text-[13px]/7'
        >
            <p className='tm-row text-foreground' style={{ '--d': '0ms' } as CSSProperties}>
                <span className='text-(--hot)'>~</span> systemctl --user list-units --mine
            </p>
            <div
                className={`${columns} tm-row mt-3 border-b border-(--color-border-subtle) pb-1 text-[10px] tracking-wider uppercase md:text-[11px]`}
                style={{ '--d': '120ms' } as CSSProperties}
            >
                <span>Unit</span>
                <span>State</span>
                <span>Users</span>
                <span>Mem</span>
                <span className='max-sm:hidden'>Note</span>
            </div>
            {units.map((unit, index) => (
                <div
                    className={`${columns} tm-row group border-b border-(--color-border-subtle)/50 transition-colors duration-150 hover:text-foreground`}
                    key={unit.name}
                    style={{ '--d': `${220 + index * 70}ms` } as CSSProperties}
                >
                    <span className='truncate text-foreground'>{unit.name}</span>
                    <span className='flex items-center gap-1.5'>
                        <span
                            className={`size-1.5 rounded-full ${unit.state === 'running' ? 'bg-(--hot)' : 'bg-muted-foreground/50'}`}
                        />
                        {unit.state}
                    </span>
                    <span className='text-(--hot) tabular-nums'>1</span>
                    <span className='tabular-nums'>{unit.memory}</span>
                    <span className='truncate tabular-nums max-sm:hidden'>{unit.note(tick)}</span>
                </div>
            ))}
            <p className='tm-row mt-3' style={{ '--d': '640ms' } as CSSProperties}>
                5 units loaded, <span className='text-foreground'>1 user</span>, 0 support tickets
            </p>
            <p className='tm-row text-foreground' style={{ '--d': '720ms' } as CSSProperties}>
                <span className='text-(--hot)'>~</span>{' '}
                <span className='psx-blink inline-block h-[1.1em] w-[0.6em] translate-y-[0.2em] bg-foreground' />
            </p>
        </div>
    )
}
