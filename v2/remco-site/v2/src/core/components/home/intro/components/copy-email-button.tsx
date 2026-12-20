'use client'

import { useState } from 'react'

import { MailGlyph } from './intro-icons'
import { RollLabel } from './roll-label'

type Props = {
    user: string
    domain: string
}

type CopyState = 'idle' | 'copied' | 'failed'

export function CopyEmailButton({ user, domain }: Props) {
    const [state, setState] = useState<CopyState>('idle')
    const spelled = `${user}[at]${domain.replace('.', '[dot]')}`
    const labels: Record<CopyState, string> = {
        idle: 'Copy email',
        copied: spelled,
        failed: 'Copy failed'
    }

    async function handleClick() {
        try {
            await navigator.clipboard.writeText([user, domain].join('@'))
            setState('copied')
        } catch {
            setState('failed')
        }
    }

    return (
        <button
            className='group/glyph btn overflow-hidden rounded-md px-3 py-1 whitespace-nowrap [perspective:400px]'
            data-copied={state === 'copied' ? '' : undefined}
            onClick={handleClick}
            title={state === 'copied' ? 'Copied to clipboard' : undefined}
            type='button'
        >
            <MailGlyph />
            <RollLabel hint='Say hello' text={labels[state]} />
        </button>
    )
}
