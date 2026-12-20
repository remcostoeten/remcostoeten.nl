'use client'

import type { MouseEvent, ReactNode } from 'react'

type Props = {
    children: ReactNode
}

export function PrintButton({ children }: Props) {
    function onClick(event: MouseEvent<HTMLButtonElement>) {
        const sheet = event.currentTarget.closest('.cv')
        sheet?.setAttribute('data-print', '')
        print()
        sheet?.removeAttribute('data-print')
    }

    return (
        <button type='button' onClick={onClick}>
            {children}
        </button>
    )
}
