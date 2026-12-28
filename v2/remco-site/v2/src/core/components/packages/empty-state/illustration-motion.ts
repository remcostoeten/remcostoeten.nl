import { useEffect, useRef } from 'react'

import { stillMotion } from '@/core/utils/still-motion'

export type IllustrationMotion = (node: HTMLElement) => void | (() => void)

export const easeOut = 'cubic-bezier(0.23, 1, 0.32, 1)'
export const easeInOut = 'cubic-bezier(0.77, 0, 0.175, 1)'

/**
 * @name prefersReducedMotion
 * @description Tells whether the visitor asked for reduced motion, so a loop, a scripted
 * animation or a smooth scroll can be skipped. Call it in the browser only.
 *
 * @example
 * if (prefersReducedMotion()) return;
 */
export function prefersReducedMotion() {
    return stillMotion().matches
}

/**
 * @name useIllustrationMotion
 * @description Runs a looping motion on an illustration while it, or the EmptyState around it,
 * has a loop. Stops and returns the drawing to rest when the loop is turned off.
 *
 * @example
 * const ref = useIllustrationMotion(animateEnvelope);
 */
export function useIllustrationMotion(motion: IllustrationMotion) {
    const ref = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const node = ref.current
        if (!node) return
        let stop: (() => void) | null = null

        function start(target: HTMLElement) {
            const cleanup = motion(target)
            return () => {
                cleanup?.()
                for (const animation of target.getAnimations({ subtree: true })) animation.cancel()
            }
        }

        function sync() {
            const active = node?.closest('[data-loop]')
            if (active && node && !prefersReducedMotion()) stop ??= start(node)
            else {
                stop?.()
                stop = null
            }
        }

        const still = stillMotion()
        still.addEventListener('change', sync)
        const observer = new MutationObserver(sync)
        for (const host of [node, node.closest('section')])
            if (host) observer.observe(host, { attributeFilter: ['data-loop'] })
        sync()

        return () => {
            observer.disconnect()
            still.removeEventListener('change', sync)
            stop?.()
        }
    }, [motion])

    return ref
}

/**
 * @name loop
 * @description Starts an infinite Web Animation on a node, eased in and out unless the
 * options say otherwise. Missing nodes are skipped.
 *
 * @example
 * loop(node.querySelector("[data-a=lamp]"), [{ opacity: 0.2 }, { opacity: 0.9 }], { duration: 2200 });
 */
export function loop(
    target: Element | null,
    frames: Keyframe[],
    options: KeyframeAnimationOptions
) {
    return (
        target?.animate(frames, { iterations: Infinity, easing: 'ease-in-out', ...options }) ?? null
    )
}

/**
 * @name sequence
 * @description Runs an infinite keyframe sequence linearly, with every segment eased in and
 * out unless a frame sets its own easing.
 *
 * @example
 * sequence(flap, [{ transform: "scaleY(1)", offset: 0 }, { transform: "scaleY(0)", offset: 1 }], 5600);
 */
export function sequence(target: Element | null, frames: Keyframe[], duration: number, delay = 0) {
    const eased = frames.map((frame) => ({ easing: easeInOut, ...frame }))
    return loop(target, eased, { duration, delay, easing: 'linear', fill: 'backwards' })
}

/**
 * @name pivot
 * @description Sets the transform origin of an SVG element, either around its own box or at
 * a point in the drawing's coordinates.
 *
 * @example
 * pivot(clapper, "view-box", "110px 22px");
 */
export function pivot(target: Element | null, box: 'fill-box' | 'view-box', origin: string) {
    if (!(target instanceof SVGElement)) return
    target.style.transformBox = box
    target.style.transformOrigin = origin
}

/**
 * @name all
 * @description Returns every element under a node that carries the given `data-a` part name.
 *
 * @example
 * all(node, "dot").forEach((dot, index) => loop(dot, frames, { duration: 900, delay: index * 40 }));
 */
export function all(node: HTMLElement, part: string) {
    return [...node.querySelectorAll<SVGElement>(`[data-a="${part}"]`)]
}

/**
 * @name one
 * @description Returns the first element under a node that carries the given `data-a` part name.
 *
 * @example
 * loop(one(node, "caret"), [{ opacity: 1 }, { opacity: 0 }], { duration: 1000 });
 */
export function one(node: HTMLElement, part: string) {
    return node.querySelector<SVGElement>(`[data-a="${part}"]`)
}
