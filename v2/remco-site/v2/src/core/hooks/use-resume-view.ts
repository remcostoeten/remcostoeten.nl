'use client'

import { useSyncExternalStore } from 'react'

type View = 'story' | 'cv'

let view: View = 'story'
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
    listeners.add(listener)
    return () => listeners.delete(listener)
}

/**
 * @name setResumeView
 * @description Switches the experience section between the timeline and the resume sheet, and notifies every subscriber.
 * @example setResumeView("cv");
 */
export function setResumeView(next: View) {
    if (next === view) return
    view = next
    for (const listener of listeners) listener()
}

/**
 * @name useResumeView
 * @description Reads the shared experience view so the hero button and the experience header stay in sync.
 * @example const open = useResumeView() === "cv";
 */
export function useResumeView() {
    return useSyncExternalStore(
        subscribe,
        () => view,
        () => 'story' as View
    )
}
