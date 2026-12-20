'use client'

import { site } from '@/core/configs/site-config'
import { setResumeView } from '@/core/hooks/use-resume-view'

export function ContactLink() {
    return (
        <button
            onClick={() => {
                location.href = `mailto:${[site.email.user, site.email.domain].join('@')}`
            }}
            type='button'
        >
            Contact
        </button>
    )
}

export function ResumeLink() {
    return (
        <a
            href='/#experience'
            onClick={(event) => {
                const target = document.getElementById('experience')
                if (!target) return
                event.preventDefault()
                setResumeView('cv')
                const still = matchMedia('(prefers-reduced-motion: reduce)').matches
                target.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
            }}
        >
            Resume
        </a>
    )
}
