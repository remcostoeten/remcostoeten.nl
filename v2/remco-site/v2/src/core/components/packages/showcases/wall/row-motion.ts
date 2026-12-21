import {
    easeOut,
    prefersReducedMotion
} from '@/core/components/packages/empty-state/illustration-motion'

import { holdLoops } from './tile-motion'

const openMs = 350
const closeMs = 250
const holdMs = 520
const neighbourOrder = 2
const still = { x: 0, y: 0 }

type Edges = { top: number; bottom: number; left: number; order: number }

type Offset = { x: number; y: number }

export type WallSnapshot = {
    anchor: HTMLElement
    edges: Map<HTMLElement, Edges>
    revealed: Map<HTMLElement, number>
}

let running: Animation[] = []

/**
 * @name track
 * @description Remembers an animation of the wall, so the next change can stop it.
 * @example
 * track(tile.animate({ opacity: [0, 1] }, 200));
 */
export function track(animation: Animation) {
    running.push(animation)
    return animation
}

/**
 * @name stopMotion
 * @description Stops every animation of the wall that still runs. Measure positions first, because elements jump to their final place.
 * @example
 * stopMotion();
 */
export function stopMotion() {
    for (const animation of running) animation.cancel()
    running = []
}

function edgesOf(element: HTMLElement): Edges {
    const { top, bottom, left } = element.getBoundingClientRect()
    return { top, bottom, left, order: Number(element.style.order) }
}

function rowsIn(grid: HTMLElement) {
    return [...grid.querySelectorAll<HTMLElement>(':scope > [data-wall-row]')]
}

function tilesIn(grid: HTMLElement) {
    return [...grid.querySelectorAll<HTMLElement>(':scope > [id]')].filter(
        (tile) => tile.offsetParent
    )
}

function ownerOf(row: HTMLElement) {
    return document.getElementById(row.dataset.below ?? '')
}

/**
 * @name aroundGrid
 * @description Returns everything on the page that a change in the height of the wall can move.
 * @example
 * for (const element of aroundGrid(grid)) measure(element);
 */
export function aroundGrid(grid: HTMLElement) {
    const found: HTMLElement[] = []
    for (let node = grid; node.parentElement && node !== document.body; node = node.parentElement) {
        for (const sibling of node.parentElement.children) {
            if (sibling !== node && sibling instanceof HTMLElement) found.push(sibling)
        }
    }
    return found
}

function movers(grid: HTMLElement) {
    return [...tilesIn(grid), ...aroundGrid(grid)]
}

function crossesScreen(before: Edges, after: Edges) {
    return (
        Math.max(before.bottom, after.bottom) > 0 && Math.min(before.top, after.top) < innerHeight
    )
}

function slide(element: Element, from: Offset, to: Offset, duration: number) {
    const keyframes = [from, to].map(({ x, y }) => ({ translate: `${x}px ${y}px` }))
    return track(
        element.animate(keyframes, {
            duration,
            easing: easeOut,
            fill: to.x === 0 && to.y === 0 ? 'none' : 'forwards'
        })
    )
}

/**
 * @name snapshotWall
 * @description Records where everything on the page is on screen, before a row of the wall opens or closes. Call it right before the state change and pass the result to playWall.
 * @example
 * snapshotRef.current = snapshotWall(grid, tile);
 */
export function snapshotWall(grid: HTMLElement, anchor: HTMLElement): WallSnapshot {
    return {
        anchor,
        edges: new Map([anchor, ...movers(grid)].map((element) => [element, edgesOf(element)])),
        revealed: new Map(
            rowsIn(grid).map((row) => {
                if (row.dataset.state === 'warm') return [row, 0]
                const clip = row.firstElementChild
                const bottom = clip?.getBoundingClientRect().bottom ?? 0
                return [row, bottom - row.getBoundingClientRect().top]
            })
        )
    }
}

/**
 * @name playWall
 * @description Slides the page from a snapshot to its new layout with transforms only, and fades in the tiles that come from somewhere else, so opening a row costs one layout instead of one per frame. Keeps the anchor tile at the same spot on screen.
 * @example
 * playWall(grid, snapshot, (id) => unmount(id));
 */
export function playWall(
    grid: HTMLElement,
    { anchor, edges, revealed }: WallSnapshot,
    onClosed: (id: string) => void
) {
    stopMotion()
    holdLoops(holdMs)

    const rows = rowsIn(grid).filter((row) => row.dataset.state !== 'warm')
    for (const row of rows) {
        const owner = ownerOf(row)
        row.style.top = row.inert && owner ? `${owner.offsetTop + owner.offsetHeight}px` : ''
    }

    const shift = edgesOf(anchor).top - (edges.get(anchor)?.top ?? 0)
    if (Math.abs(shift) >= 1) scrollBy({ top: shift, behavior: 'instant' })

    if (prefersReducedMotion()) {
        for (const row of rows) if (row.inert) onClosed(row.dataset.wallRow ?? '')
        return
    }

    const duration = rows.some((row) => !row.inert) ? openMs : closeMs
    const heights = rows.map((row) => row.offsetHeight)
    const tiles = new Set(tilesIn(grid))
    const moves = new Map<HTMLElement, Offset & { row: number | null; visible: boolean }>()
    const arrivals: { tile: HTMLElement; after: Edges }[] = []
    for (const element of movers(grid)) {
        const before = edges.get(element)
        const after = edgesOf(element)
        const isTile = tiles.has(element)
        if (!before || (isTile && Math.abs(after.order - before.order) > neighbourOrder)) {
            if (isTile) arrivals.push({ tile: element, after })
            continue
        }
        moves.set(element, {
            x: isTile ? before.left - after.left : 0,
            y: before.top - after.top,
            row: isTile ? after.top : null,
            visible: crossesScreen(before, after)
        })
    }

    for (const [element, { x, y, visible }] of moves) {
        if (visible && Math.hypot(x, y) >= 0.5) slide(element, { x, y }, still, duration)
    }

    for (const { tile, after } of arrivals) {
        if (after.bottom < 0 || after.top > innerHeight) continue
        const neighbours = [...moves.values()].filter(({ row }) => row === after.top)
        const x = Math.max(0, ...neighbours.map((neighbour) => neighbour.x))
        const y = neighbours[0]?.y ?? 0
        if (x || y) slide(tile, { x, y }, still, duration)
        track(tile.animate({ opacity: [0, 1] }, { duration, easing: easeOut }))
    }

    for (const [index, row] of rows.entries()) {
        const clip = row.firstElementChild
        const content = clip?.firstElementChild
        const owner = ownerOf(row)
        if (!clip || !content) continue
        const height = heights[index]
        const from = height - (revealed.get(row) ?? 0)
        const to = row.inert ? height : 0
        const delta = (owner && moves.get(owner)?.y) ?? 0
        if (Math.abs(delta) >= 0.5) slide(row, { x: 0, y: delta }, still, duration)
        slide(content, { x: 0, y: from }, { x: 0, y: to }, duration)
        const reveal = slide(clip, { x: 0, y: -from }, { x: 0, y: -to }, duration)
        if (row.inert) {
            reveal.finished.then(
                () => onClosed(row.dataset.wallRow ?? ''),
                () => {}
            )
        }
    }
}
