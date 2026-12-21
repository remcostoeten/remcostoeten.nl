import {
    easeOut,
    prefersReducedMotion
} from '@/core/components/packages/empty-state/illustration-motion'

import { aroundGrid, stopMotion, track } from './row-motion'
import { holdLoops } from './tile-motion'

const moveMs = 260
const enterMs = 200
const leaveMs = 130

type Place = { top: number; bottom: number; left: number; width: number; opacity: number }

export type FilterSnapshot = {
    items: Map<HTMLElement, Place>
    around: Map<HTMLElement, number>
}

function partsOf(item: HTMLElement) {
    return item.id ? [...item.children] : [item]
}

function placeOf(item: HTMLElement): Place {
    const [part] = partsOf(item)
    const { top, left } = part.getBoundingClientRect()
    return {
        top,
        left,
        bottom: top + item.offsetHeight,
        width: item.offsetWidth,
        opacity: Number(getComputedStyle(part).opacity)
    }
}

function itemsIn(grid: HTMLElement) {
    return [...grid.children].filter(
        (child): child is HTMLElement =>
            child instanceof HTMLElement &&
            child.offsetParent !== null &&
            !child.inert &&
            !('leaving' in child.dataset)
    )
}

function isOnScreen({ top, bottom }: Place) {
    return bottom > 0 && top < innerHeight
}

function fadeAway(grid: HTMLElement, item: HTMLElement, place: Place) {
    const origin = grid.getBoundingClientRect()
    const copy = document.createElement('div')
    for (const part of partsOf(item)) copy.append(part.cloneNode(true))
    copy.dataset.leaving = ''
    copy.ariaHidden = 'true'
    copy.inert = true
    Object.assign(copy.style, {
        position: 'absolute',
        pointerEvents: 'none',
        top: `${place.top - origin.top}px`,
        left: `${place.left - origin.left}px`,
        width: `${place.width}px`
    })
    grid.append(copy)
    const fade = track(
        copy.animate(
            { opacity: [place.opacity, 0] },
            { duration: leaveMs, easing: easeOut, fill: 'forwards' }
        )
    )
    fade.finished.then(
        () => copy.remove(),
        () => copy.remove()
    )
}

/**
 * @name snapshotFilter
 * @description Records where the tiles of the wall are on screen before a search changes them. Call it right before the state change and pass the result to playFilter.
 * @example
 * filterRef.current = snapshotFilter(grid);
 */
export function snapshotFilter(grid: HTMLElement): FilterSnapshot {
    return {
        items: new Map(itemsIn(grid).map((item) => [item, placeOf(item)])),
        around: new Map(
            aroundGrid(grid)
                .filter((element) => getComputedStyle(element).position !== 'sticky')
                .map((element) => [element, element.getBoundingClientRect().top])
        )
    }
}

/**
 * @name playFilter
 * @description Moves the tiles that stay from a snapshot to their new place, fades in the new ones and fades out copies of the ones that left. Typing on during the animation continues from where everything is. The lines between the tiles do not move.
 * @example
 * playFilter(grid, snapshot);
 */
export function playFilter(grid: HTMLElement, { items, around }: FilterSnapshot) {
    stopMotion()
    if (prefersReducedMotion()) return
    holdLoops(moveMs)

    const shown = new Map(itemsIn(grid).map((item) => [item, placeOf(item)]))
    const shifts = aroundGrid(grid).map((element) => {
        const before = around.get(element)
        return {
            element,
            y: before === undefined ? 0 : before - element.getBoundingClientRect().top
        }
    })

    for (const [item, place] of items) {
        if (!shown.has(item) && isOnScreen(place)) fadeAway(grid, item, place)
    }

    for (const [item, after] of shown) {
        const before = items.get(item)
        const start = before && isOnScreen(before) ? before : null
        if (!isOnScreen(after)) continue
        const x = start ? start.left - after.left : 0
        const y = start ? start.top - after.top : 0
        const opacity = start?.opacity ?? 0
        for (const part of partsOf(item)) {
            if (Math.hypot(x, y) >= 0.5)
                track(
                    part.animate(
                        { translate: [`${x}px ${y}px`, '0px 0px'] },
                        { duration: moveMs, easing: easeOut }
                    )
                )
            if (opacity < 1)
                track(
                    part.animate({ opacity: [opacity, 1] }, { duration: enterMs, easing: easeOut })
                )
        }
    }

    for (const { element, y } of shifts) {
        if (Math.abs(y) < 0.5 || element.getBoundingClientRect().top > innerHeight) continue
        track(
            element.animate(
                { translate: [`0px ${y}px`, '0px 0px'] },
                { duration: moveMs, easing: easeOut }
            )
        )
    }
}
