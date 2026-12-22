'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

import { usePanelMotion } from '@/core/hooks/use-panel-motion'
import { cn } from '@/core/utils/cn'
import { easeOutQuint } from '@/core/utils/easing'

const focusable = 'a[href], button, input, select, textarea, [tabindex]'
const maskedHeight = 40
const closedHeight = 400
const fadeHeight = 176
const timing = { duration: 400, easing: easeOutQuint }

type Props = {
    more: string
    className?: string
    children: React.ReactNode
}

/**
 * @name Peek
 * @description Shows the start of a long block, fades out the rest and opens it with a button. The content stays in the HTML.
 * @example
 * <Peek more="View all 9 questions">{questions}</Peek>
 */
export function Peek({ more, className, children }: Props) {
    const ref = useRef<HTMLDivElement>(null)
    const clipRef = useRef<HTMLDivElement>(null)
    const closing = useRef(false)
    const [open, setOpen] = useState(false)
    const recordPanels = usePanelMotion(open)

    useEffect(() => {
        const clip = clipRef.current
        if (open || !clip) return
        const cut = clip.getBoundingClientRect().bottom - maskedHeight
        const hidden = [...clip.querySelectorAll<HTMLElement>(focusable)].filter(
            (element) => element.getBoundingClientRect().top >= cut
        )
        for (const element of hidden) element.inert = true
        return () => {
            for (const element of hidden) element.inert = false
        }
    }, [open])

    useLayoutEffect(() => {
        const content = clipRef.current?.firstElementChild
        if (!closing.current || !(content instanceof HTMLElement)) return
        closing.current = false
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
        const from = `100% ${content.offsetHeight + fadeHeight}px`
        content.animate({ maskSize: [from, `100% ${closedHeight}px`] }, timing)
    }, [open])

    function toggle() {
        const clip = clipRef.current
        if (open) ref.current?.scrollIntoView({ block: 'nearest' })
        if (clip) recordPanels(clip, [clip], timing)
        closing.current = open
        setOpen(!open)
    }

    return (
        <div className={cn('scroll-mt-24', className)} ref={ref}>
            <div
                className={cn('group/peek', open ? 'h-auto' : 'h-100')}
                data-cut={open ? undefined : ''}
                ref={clipRef}
            >
                <div className='group-data-cut/peek:[mask-image:linear-gradient(to_bottom,#000_calc(100%-11rem),transparent_calc(100%-2.5rem))] group-data-cut/peek:[mask-size:100%_25rem] group-data-cut/peek:[mask-repeat:no-repeat] group-data-cut/peek:[clip-path:inset(0_0_calc(100%-25rem)_0)]'>
                    {children}
                </div>
            </div>
            <button
                aria-expanded={open}
                className={cn(
                    'relative flex h-11 w-full cursor-pointer items-center justify-between px-6 font-mono text-[11px] text-muted-foreground transition-colors duration-150 ease-out outline-none hover:text-foreground focus-visible:text-foreground',
                    open ? 'border-t border-(--color-border-subtle)' : '-mt-11'
                )}
                onClick={toggle}
                type='button'
            >
                {open ? 'Show less' : more}
                <span aria-hidden='true'>{open ? '−' : '+'}</span>
            </button>
        </div>
    )
}
