'use client'

import { useEffect } from 'react'

const WARM_AFTER_MS = 500
const COOL_DOWN_MS = 300

function tipOf(target: EventTarget | null) {
    return target instanceof Element ? target.closest('[data-tip]') : null
}

export function TipWarmth() {
    useEffect(() => {
        const root = document.documentElement
        let openTimer = 0
        let coolTimer = 0

        function enter(target: EventTarget | null, related: EventTarget | null) {
            const tip = tipOf(target)
            if (!tip || tip === tipOf(related)) return
            window.clearTimeout(coolTimer)
            if (root.hasAttribute('data-tip-warm')) return
            window.clearTimeout(openTimer)
            openTimer = window.setTimeout(
                () => root.setAttribute('data-tip-warm', ''),
                WARM_AFTER_MS
            )
        }

        function leave(target: EventTarget | null, related: EventTarget | null) {
            const tip = tipOf(target)
            if (!tip || tip === tipOf(related)) return
            window.clearTimeout(openTimer)
            window.clearTimeout(coolTimer)
            coolTimer = window.setTimeout(() => root.removeAttribute('data-tip-warm'), COOL_DOWN_MS)
        }

        const onOver = (event: PointerEvent) => enter(event.target, event.relatedTarget)
        const onOut = (event: PointerEvent) => leave(event.target, event.relatedTarget)
        const onFocusIn = (event: FocusEvent) => enter(event.target, event.relatedTarget)
        const onFocusOut = (event: FocusEvent) => leave(event.target, event.relatedTarget)

        document.addEventListener('pointerover', onOver)
        document.addEventListener('pointerout', onOut)
        document.addEventListener('focusin', onFocusIn)
        document.addEventListener('focusout', onFocusOut)
        return () => {
            window.clearTimeout(openTimer)
            window.clearTimeout(coolTimer)
            root.removeAttribute('data-tip-warm')
            document.removeEventListener('pointerover', onOver)
            document.removeEventListener('pointerout', onOut)
            document.removeEventListener('focusin', onFocusIn)
            document.removeEventListener('focusout', onFocusOut)
        }
    }, [])

    return null
}
