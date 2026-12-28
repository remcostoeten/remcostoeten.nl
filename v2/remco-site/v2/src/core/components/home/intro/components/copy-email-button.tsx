'use client'

import { useEffect, useRef, useState } from 'react'

import { MailGlyph } from './intro-icons'
import { RollLabel } from './roll-label'

type Props = {
    user: string
    domain: string
}

type CopyState = 'idle' | 'copied' | 'failed'

const resetMs: Record<CopyState, number> = { idle: 0, copied: 2400, failed: 8000 }

export function CopyEmailButton({ user, domain }: Props) {
    const [state, setState] = useState<CopyState>('idle')
    const timerRef = useRef(0)
    const address = [user, domain].join('@')
    const spelled = `${user}[at]${domain.replace('.', '[dot]')}`
    const labels: Record<CopyState, string> = {
        idle: 'Copy email',
        copied: spelled,
        failed: address
    }

    useEffect(() => () => clearTimeout(timerRef.current), [])

    async function handleClick() {
        const next = await navigator.clipboard.writeText(address).then(
            (): CopyState => 'copied',
            (): CopyState => 'failed'
        )
        setState(next)
        clearTimeout(timerRef.current)
        timerRef.current = window.setTimeout(() => setState('idle'), resetMs[next])
    }

    const announcements: Record<CopyState, string> = {
        idle: '',
        copied: 'Email address copied',
        failed: `Copy failed. The address is ${address}`
    }

    return (
        <>
            <button
                className='group/glyph btn overflow-hidden rounded-md px-3 py-1 whitespace-nowrap [perspective:400px]'
                data-copied={state === 'copied' ? '' : undefined}
                onClick={handleClick}
                title={
                    state === 'copied'
                        ? 'Copied to clipboard'
                        : state === 'failed'
                          ? 'Copy failed, the address is shown instead'
                          : undefined
                }
                type='button'
            >
                <MailGlyph />
                <RollLabel hint='Say hello' text={labels[state]} />
            </button>
            <span className='sr-only' role='status'>
                {announcements[state]}
            </span>
        </>
    )
}
