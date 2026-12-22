import { useLayoutEffect, useRef } from 'react'

import {
    playPanels,
    snapshotPanels,
    type PanelSnapshot,
    type PanelTiming
} from '@/core/utils/panel-motion'

/**
 * @name usePanelMotion
 * @description Animates panels that open or close when a state value changes. Call the returned function right before the state update, with the element that must keep its place on screen and every panel that changes.
 * @example
 * const recordPanels = usePanelMotion(open);
 * recordPanels(event.currentTarget, [panel]);
 * setOpen(!open);
 */
export function usePanelMotion(state: boolean | number) {
    const pending = useRef<PanelSnapshot | null>(null)

    useLayoutEffect(() => {
        const snapshot = pending.current
        pending.current = null
        if (snapshot) playPanels(snapshot)
    }, [state])

    function record(anchor: HTMLElement, panels: readonly HTMLElement[], timing?: PanelTiming) {
        pending.current = snapshotPanels(anchor, panels, timing)
    }

    return record
}
