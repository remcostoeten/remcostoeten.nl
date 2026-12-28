import { prefersReducedMotion } from '@/core/components/packages/empty-state/illustration-motion'
import { stillMotion } from '@/core/utils/still-motion'

const settleMs = 150

const tiles = new Set<HTMLElement>()
const visible = new Set<Element>()
let observer: IntersectionObserver | null = null
let paused: Animation[] = []
let held = false
let heldUntil = 0
let settleTimer = 0
let syncFrame = 0

function syncNext() {
    syncFrame = 0
    if (held) return
    const still = prefersReducedMotion()
    for (const tile of tiles) {
        const shown = !still && visible.has(tile)
        if (shown === 'loop' in tile.dataset) continue
        if (shown) tile.dataset.loop = 'float'
        else delete tile.dataset.loop
        syncFrame = requestAnimationFrame(syncNext)
        return
    }
}

function requestSync() {
    if (!held) syncFrame ||= requestAnimationFrame(syncNext)
}

function release() {
    held = false
    for (const animation of paused) if (animation.playState === 'paused') animation.play()
    paused = []
    requestSync()
}

function hold(ms: number, find: () => Animation[]) {
    heldUntil = Math.max(heldUntil, performance.now() + ms)
    clearTimeout(settleTimer)
    settleTimer = window.setTimeout(release, heldUntil - performance.now())
    const found = find().filter((animation) => animation.playState === 'running')
    held = true
    for (const animation of found) animation.pause()
    paused.push(...found)
}

function tileLoops() {
    return [...tiles]
        .filter((tile) => 'loop' in tile.dataset)
        .flatMap((tile) => tile.getAnimations({ subtree: true }))
}

function onScroll() {
    hold(settleMs, () => (held ? [] : tileLoops()))
}

/**
 * @name holdLoops
 * @description Freezes every endless animation on the page for a moment, so a row that opens or closes has the whole frame to itself.
 * @example
 * holdLoops(500);
 */
export function holdLoops(ms: number) {
    hold(ms, () =>
        document
            .getAnimations()
            .filter((animation) => animation.effect?.getTiming().iterations === Infinity)
    )
}

function onIntersect(entries: IntersectionObserverEntry[]) {
    for (const { target, isIntersecting } of entries) {
        if (isIntersecting) visible.add(target)
        else visible.delete(target)
    }
    requestSync()
}

/**
 * @name playWhileVisible
 * @description Loops a tile's illustration while it is on screen. All loops hold still during a scroll and tiles start one per frame after it, because running them while scrolling drops frames.
 * @example
 * useEffect(() => playWhileVisible(ref.current), []);
 */
export function playWhileVisible(tile: HTMLElement | null) {
    if (!tile) return
    if (tiles.size === 0) {
        addEventListener('scroll', onScroll, { passive: true })
        stillMotion().addEventListener('change', requestSync)
    }
    observer ??= new IntersectionObserver(onIntersect)
    tiles.add(tile)
    observer.observe(tile)

    return () => {
        tiles.delete(tile)
        visible.delete(tile)
        observer?.unobserve(tile)
        delete tile.dataset.loop
        if (tiles.size > 0) return
        removeEventListener('scroll', onScroll)
        stillMotion().removeEventListener('change', requestSync)
        clearTimeout(settleTimer)
        cancelAnimationFrame(syncFrame)
        syncFrame = 0
        held = false
        heldUntil = 0
        paused = []
    }
}
