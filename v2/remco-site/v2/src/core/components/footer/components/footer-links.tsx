'use client'

import Link from 'next/link'
import { useSyncExternalStore } from 'react'

import { site } from '@/core/configs/site-config'
import { setResumeView } from '@/core/hooks/use-resume-view'
import { noop } from '@/core/utils/noop'

function subscribe() {
    return noop
}

function mailto() {
    return `mailto:${[site.email.user, site.email.domain].join('@')}`
}

export function ContactLink() {
    const href = useSyncExternalStore(subscribe, mailto, () => undefined)

    return <a href={href}>Contact</a>
}

export function ResumeLink() {
    return (
        <Link
            href='/#experience'
            onClick={(event) => {
                setResumeView('cv')
                const target = document.getElementById('experience')
                if (!target) return
                event.preventDefault()
                const still = matchMedia('(prefers-reduced-motion: reduce)').matches
                target.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
                target.tabIndex = -1
                target.style.outline = 'none'
                target.focus({ preventScroll: true })
            }}
        >
            Resume
        </Link>
    )
}
