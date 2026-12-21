'use client'

import type { MouseEvent, ReactNode } from 'react'

type Props = {
    children: ReactNode
}

export function PrintButton({ children }: Props) {
    function onClick(event: MouseEvent<HTMLButtonElement>) {
        const sheet = event.currentTarget.closest('.cv')
        if (!sheet) return print()
        sheet.setAttribute('data-print', '')
        addEventListener('afterprint', () => sheet.removeAttribute('data-print'), { once: true })
        print()
    }

    return (
        <button type='button' onClick={onClick}>
            {children}
        </button>
    )
}
