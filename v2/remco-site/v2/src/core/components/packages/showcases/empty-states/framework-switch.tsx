'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useRef, type PointerEvent } from 'react'

import { cn } from '@/core/utils/cn'

import { frameworks, type Framework } from './framework'
import { useFramework } from './framework-context'

type Props = {
    search: string
}

function isPlainPress(event: PointerEvent) {
    const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
    return event.pointerType === 'mouse' && event.button === 0 && !modified
}

export function FrameworkSwitch({ search }: Props) {
    const router = useRouter()
    const { framework, choose } = useFramework()
    const pressedRef = useRef<Framework | null>(null)

    return (
        <nav
            aria-label='Framework'
            className='relative -mx-2 grid grid-cols-2 font-mono text-[11px]'
        >
            <span
                aria-hidden='true'
                className={cn(
                    'absolute inset-y-0 left-0 w-1/2 rounded-sm bg-foreground/8 transition-transform duration-250 ease-(--ease-out-quint)',
                    framework === 'gpui' && 'translate-x-full'
                )}
            />
            {frameworks.map(({ id, label, href }) => (
                <Link
                    aria-current={id === framework ? 'page' : undefined}
                    className={cn(
                        'relative flex h-7 items-center justify-center rounded-sm px-2 transition-colors duration-150 ease-out outline-none',
                        id === framework
                            ? 'text-foreground focus-visible:bg-foreground/6'
                            : 'text-muted-foreground hover:text-foreground focus-visible:bg-foreground/5 focus-visible:text-foreground'
                    )}
                    draggable={false}
                    href={`${href}${search}`}
                    key={id}
                    onClick={(event) => {
                        if (pressedRef.current === id) event.preventDefault()
                        else if (!event.metaKey && !event.ctrlKey && !event.shiftKey) choose(id)
                        pressedRef.current = null
                    }}
                    onPointerDown={(event) => {
                        pressedRef.current = null
                        if (!isPlainPress(event)) return
                        pressedRef.current = id
                        if (id === framework) return
                        choose(id)
                        router.replace(`${href}${search}`, { scroll: false })
                    }}
                    prefetch
                    replace
                    scroll={false}
                >
                    {label}
                </Link>
            ))}
        </nav>
    )
}
