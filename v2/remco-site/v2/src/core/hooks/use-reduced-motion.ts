'use client'

import { useSyncExternalStore } from 'react'

const query = '(prefers-reduced-motion: reduce)'

function subscribe(onChange: () => void) {
    const media = matchMedia(query)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
}

/**
 * @name useReducedMotion
 * @description Returns true when the visitor asked for reduced motion. Server render assumes motion is allowed.
 * @example const still = useReducedMotion();
 */
export function useReducedMotion() {
    return useSyncExternalStore(
        subscribe,
        () => matchMedia(query).matches,
        () => false
    )
}
