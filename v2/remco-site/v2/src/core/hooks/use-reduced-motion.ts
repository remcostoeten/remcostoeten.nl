'use client'

import { useSyncExternalStore } from 'react'

import { stillMotion } from '@/core/utils/still-motion'

function subscribe(onChange: () => void) {
    const still = stillMotion()
    still.addEventListener('change', onChange)
    return () => still.removeEventListener('change', onChange)
}

/**
 * @name useReducedMotion
 * @description Returns true when the visitor asked for reduced motion or paused animations. Server render assumes motion is allowed.
 * @example const still = useReducedMotion();
 */
export function useReducedMotion() {
    return useSyncExternalStore(
        subscribe,
        () => stillMotion().matches,
        () => false
    )
}
