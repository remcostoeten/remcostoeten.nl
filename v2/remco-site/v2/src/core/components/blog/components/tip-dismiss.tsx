'use client'

import { useEffect } from 'react'

export function TipDismiss() {
    useEffect(() => {
        function onKeyDown(event: KeyboardEvent) {
            if (event.key !== 'Escape') return
            const bar = document.querySelector<HTMLElement>(
                '.post-strip-bar:is(:hover, :focus-visible):not([data-dismissed])'
            )
            if (!bar) return
            bar.dataset.dismissed = ''
            function restore() {
                delete bar?.dataset.dismissed
            }
            bar.addEventListener('pointerleave', restore, { once: true })
            bar.addEventListener('blur', restore, { once: true })
        }
        addEventListener('keydown', onKeyDown)
        return () => removeEventListener('keydown', onKeyDown)
    }, [])

    return null
}
