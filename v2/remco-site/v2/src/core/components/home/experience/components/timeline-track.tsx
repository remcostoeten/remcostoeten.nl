'use client'

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'

import { useReducedMotion } from '@/core/hooks/use-reduced-motion'

type Props = {
    initialOpen: number
    children: ReactNode
}

type Roles = {
    open: number
    toggle: (index: number) => void
}

type Painted = {
    node: HTMLElement
    fill: HTMLElement | null
    mark: HTMLElement | SVGElement | null
    logo: HTMLElement | null
}

const RolesContext = createContext<Roles>({ open: -1, toggle: () => {} })

const markPop: Keyframe[] = [
    { scale: 0.82, rotate: '-8deg', opacity: 0.5, filter: 'blur(1px)' },
    { scale: 1, rotate: '0deg', opacity: 1, filter: 'blur(0)' }
]

/**
 * @name useRoles
 * @description Reads which timeline role is expanded and the toggle that keeps at most one open.
 * @example const { open, toggle } = useRoles();
 */
export function useRoles() {
    return useContext(RolesContext)
}

function focusOf(top: number, height: number, line: number) {
    const reach = innerHeight * 0.45
    const distance = Math.max(0, top - line, line - top - height)
    const t = Math.min(1, distance / reach)
    return 1 - t * t * (3 - 2 * t)
}

export function TimelineTrack({ initialOpen, children }: Props) {
    const ref = useRef<HTMLOListElement>(null)
    const [open, setOpen] = useState(initialOpen)
    const still = useReducedMotion()

    function toggle(index: number) {
        setOpen((current) => (current === index ? -1 : index))
    }

    useEffect(() => {
        const list = ref.current
        if (!list) return
        const jobs: Painted[] = Array.from(
            list.querySelectorAll<HTMLElement>(':scope > .job'),
            (node) => ({
                node,
                fill: node.querySelector<HTMLElement>('.job-fill'),
                mark: node.querySelector<SVGElement>('.job-mark'),
                logo: node.querySelector<HTMLElement>('.job-logo')
            })
        )
        const root = list
        const rows = jobs.map((job) => ({
            ...job,
            glow: job.node.querySelector<HTMLElement>('[data-rail-glow]'),
            top: 0,
            height: 0,
            railTop: 0
        }))
        let dirty = true
        let frame = 0
        let active = false

        const written = new Map<HTMLElement, string>()

        function write(node: HTMLElement | null, name: string, value: string) {
            if (!node || written.get(node) === `${name}:${value}`) return
            written.set(node, `${name}:${value}`)
            node.style.setProperty(name, value)
        }

        function paint() {
            frame = 0
            const origin = root.getBoundingClientRect().top
            const line = innerHeight * 0.6 - origin
            if (dirty) {
                for (const job of rows) {
                    const box = job.node.getBoundingClientRect()
                    job.top = box.top - origin
                    job.height = box.height
                    const rail = job.glow?.parentElement
                    if (rail) job.railTop = rail.getBoundingClientRect().top - origin
                }
                dirty = false
            }
            rows.forEach((job) => {
                if (job.height === 0) return
                if (job.glow) {
                    const y = Math.round(
                        Math.max(
                            -144,
                            Math.min(job.top + job.height - job.railTop, line - job.railTop - 72)
                        )
                    )
                    write(job.glow, 'transform', `translateY(${y}px)`)
                    write(
                        job.glow.firstElementChild as HTMLElement | null,
                        'transform',
                        `translateY(${-(y % 8)}px)`
                    )
                }
                const progress = Math.min(1, Math.max(0, (line - job.top) / job.height))
                write(job.fill, 'transform', `scaleY(${progress.toFixed(3)})`)
                const focus = focusOf(job.top, job.height, line)
                write(job.logo, '--f', focus.toFixed(1))
                job.logo?.toggleAttribute('data-lit', focus > 0.85)
                const now = progress > 0 && progress < 1
                if (now && !job.node.hasAttribute('data-now') && !still)
                    job.mark?.animate(markPop, {
                        duration: 520,
                        easing: 'cubic-bezier(0.34, 1.3, 0.64, 1)'
                    })
                job.node.toggleAttribute('data-now', now)
                job.node.toggleAttribute('data-done', progress >= 1)
            })
        }

        function schedule() {
            frame ||= requestAnimationFrame(paint)
        }

        const sizes = new ResizeObserver(() => {
            dirty = true
            if (active) schedule()
        })
        for (const job of rows) sizes.observe(job.node)

        function listen(on: boolean) {
            if (on === active) return
            active = on
            if (on) {
                addEventListener('scroll', schedule, { passive: true })
                addEventListener('resize', schedule)
            } else {
                removeEventListener('scroll', schedule)
                removeEventListener('resize', schedule)
            }
            schedule()
        }

        const observer = new IntersectionObserver(([entry]) => listen(entry.isIntersecting), {
            rootMargin: '50% 0px'
        })
        observer.observe(list)
        const live = new IntersectionObserver(([entry]) =>
            list.toggleAttribute('data-live', entry.isIntersecting)
        )
        live.observe(list)

        return () => {
            sizes.disconnect()
            observer.disconnect()
            live.disconnect()
            listen(false)
            cancelAnimationFrame(frame)
        }
    }, [still])

    return (
        <RolesContext value={{ open, toggle }}>
            <ol ref={ref} id='story'>
                {children}
            </ol>
        </RolesContext>
    )
}
