'use client'

import { useRef } from 'react'

import { ChevronDown, X } from 'lucide-react'

import { useInView } from '@/core/hooks/use-in-view'
import { cn } from '@/core/utils/cn'

const providers = ['GitHub', 'Google']

const socialInitials = ['A', 'D', 'T']

export function AuthDrawerPreview() {
    const ref = useRef<HTMLDivElement>(null)
    const isInView = useInView(ref, { rootMargin: '0px 0px -20% 0px', once: true })

    return (
        <div ref={ref} className='absolute inset-0 overflow-hidden'>
            <div
                aria-hidden='true'
                className={cn(
                    'pointer-events-none absolute inset-x-[6%] top-[10%] flex flex-col items-center border-x border-t border-(--color-border-subtle) bg-(--color-card-bg) px-[9%] pt-2.5 pb-6 transition-[translate] duration-500 ease-(--pk-ease-drawer) select-none motion-reduce:transition-[opacity] motion-reduce:duration-200 motion-reduce:ease-[ease]',
                    isInView
                        ? 'translate-y-0 opacity-100'
                        : 'translate-y-full motion-reduce:translate-y-0 motion-reduce:opacity-0'
                )}
            >
                <span className='h-[3px] w-7 bg-muted' />
                <X className='absolute top-2.5 right-3 size-3 text-muted-foreground' />
                <p className='mt-3.5 text-[15px] font-medium tracking-tight text-foreground'>
                    Welcome back
                </p>
                <p className='mt-1 max-w-[36ch] text-center text-[9px] leading-snug text-muted-foreground'>
                    Sign in to sync your notes anywhere while keeping local-first saves intact
                </p>
                <div className='mt-3.5 grid w-full gap-1.5'>
                    {providers.map((provider) => (
                        <span
                            key={provider}
                            className='flex h-7 items-center justify-center gap-1.5 border border-border bg-background text-[10px] font-medium text-foreground'
                        >
                            Continue with {provider}
                        </span>
                    ))}
                </div>
                <div className='mt-2.5 flex items-center gap-1'>
                    {socialInitials.map((initial) => (
                        <span
                            key={initial}
                            className='flex size-5 items-center justify-center border border-border bg-background font-mono text-[8px] text-muted-foreground'
                        >
                            {initial}
                        </span>
                    ))}
                    <span className='ml-1.5 flex items-center gap-0.5 text-[8px] text-muted-foreground'>
                        Show all social methods
                        <ChevronDown className='size-2.5' />
                    </span>
                </div>
                <div className='mt-3 flex w-full items-center gap-2'>
                    <span className='h-px flex-1 bg-border' />
                    <span className='font-mono text-[7px] tracking-[0.14em] text-muted-foreground uppercase'>
                        Or continue with email
                    </span>
                    <span className='h-px flex-1 bg-border' />
                </div>
                <span className='mt-2.5 flex h-7 w-full items-center border border-border bg-background px-2 font-mono text-[10px] text-muted-foreground'>
                    demo@remcostoeten.nl
                </span>
            </div>
            <div className='pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-(--color-card-bg) from-15% to-transparent' />
        </div>
    )
}
