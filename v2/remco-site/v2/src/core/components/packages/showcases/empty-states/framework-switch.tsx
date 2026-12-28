'use client'

import Link from 'next/link'

import { cn } from '@/core/utils/cn'

import { frameworks } from './framework'
import { useFramework } from './framework-context'

type Props = {
    search: string
}

export function FrameworkSwitch({ search }: Props) {
    const { framework, choose } = useFramework()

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
                        if (!event.metaKey && !event.ctrlKey && !event.shiftKey) choose(id)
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
