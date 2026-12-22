import { noop } from './noop'

type Edges = { top: number; height: number }

type Reveal = { animation: Animation; from: number; to: number }

export type PanelTiming = { duration: number; easing: string }

export type PanelSnapshot = {
    anchor: HTMLElement
    anchorTop: number
    panels: Map<HTMLElement, number>
    edges: Map<HTMLElement, Edges>
    timing: PanelTiming
}

const defaultTiming: PanelTiming = { duration: 300, easing: 'ease-out' }
const reveals = new Map<HTMLElement, Reveal>()

let running: Animation[] = []
let undo: (() => void)[] = []

function edgesOf(element: HTMLElement): Edges {
    const { top, height } = element.getBoundingClientRect()
    return { top, height }
}

function shownHeight(panel: HTMLElement) {
    const reveal = reveals.get(panel)
    if (!reveal) return panel.offsetHeight
    const progress = reveal.animation.effect?.getComputedTiming().progress ?? 1
    return reveal.from + (reveal.to - reveal.from) * progress
}

function contentOf(panel: HTMLElement) {
    const content = panel.firstElementChild
    return content instanceof HTMLElement ? content : null
}

function movers(panels: readonly HTMLElement[]) {
    const found = new Set<HTMLElement>()
    for (const panel of panels) {
        const main = panel.closest('main') ?? document.body
        const content = contentOf(panel)
        if (content) found.add(content)
        for (let node = content ?? panel; node !== main && node.parentElement;) {
            for (const sibling of node.parentElement.children) {
                if (sibling === node || !(sibling instanceof HTMLElement)) continue
                if (!panels.some((other) => sibling.contains(other))) found.add(sibling)
            }
            node = node.parentElement
        }
    }
    return found
}

function settle() {
    for (const animation of running) animation.cancel()
    for (const restore of undo) restore()
    running = []
    undo = []
    reveals.clear()
}

function setStyle(
    element: HTMLElement,
    name: 'content-visibility' | 'height' | 'overflow-anchor',
    value: string
) {
    element.style.setProperty(name, value)
    undo.push(() => element.style.removeProperty(name))
}

function clip(height: number, shown: number) {
    return `inset(0 0 ${height - shown}px 0)`
}

function crossesScreen(before: Edges, after: Edges) {
    const top = Math.min(before.top, after.top)
    const bottom = Math.max(before.top + before.height, after.top + after.height)
    return bottom > 0 && top < innerHeight
}

/**
 * @name snapshotPanels
 * @description Records where a set of panels, those still in motion and everything around them are on screen. Call it right before the state change that opens or closes them, and pass the result to playPanels. The anchor keeps its place on screen.
 * @example
 * const snapshot = snapshotPanels(button, [panel]);
 */
export function snapshotPanels(
    anchor: HTMLElement,
    panels: readonly HTMLElement[],
    timing = defaultTiming
): PanelSnapshot {
    const moving = [...new Set([...panels, ...reveals.keys()])]
    return {
        anchor,
        anchorTop: anchor.getBoundingClientRect().top,
        panels: new Map(moving.map((panel) => [panel, shownHeight(panel)])),
        edges: new Map([...movers(moving)].map((element) => [element, edgesOf(element)])),
        timing
    }
}

/**
 * @name playPanels
 * @description Slides the page from a snapshot to its new layout and uncovers or covers the panels, so opening one costs a single layout instead of one per frame. A panel holds one content element that stays full height. Elements with data-stretch change length along the way.
 * @example
 * useLayoutEffect(() => playPanels(snapshot), [open]);
 */
export function playPanels({ anchor, anchorTop, panels, edges, timing }: PanelSnapshot) {
    settle()
    setStyle(document.documentElement, 'overflow-anchor', 'none')
    const shift = anchor.getBoundingClientRect().top - anchorTop
    if (Math.abs(shift) >= 1) scrollBy({ top: shift, behavior: 'instant' })
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return settle()

    const moves = [...edges].map(([element, before]) => ({
        element,
        before,
        after: edgesOf(element)
    }))
    const covers = [...panels].map(([panel, from]) => ({ panel, from, to: panel.offsetHeight }))

    for (const { element, before, after } of moves) {
        const cover = covers.find(({ panel }) => contentOf(panel) === element)
        const y = before.top - after.top
        const translate = [`0 ${y}px`, '0 0']
        if (cover) {
            const { panel, from, to } = cover
            const clipPath = [clip(after.height, from), clip(after.height, to)]
            const animation = element.animate({ translate, clipPath }, timing)
            reveals.set(panel, { animation, from, to })
            running.push(animation)
            continue
        }
        if (!crossesScreen(before, after)) continue
        if ('stretch' in element.dataset && before.height !== after.height) {
            const height = Math.max(before.height, after.height)
            const clipPath = [clip(height, before.height), clip(height, after.height)]
            setStyle(element, 'height', `${height}px`)
            running.push(element.animate({ translate, clipPath }, timing))
        } else if (Math.abs(y) >= 0.5) {
            running.push(element.animate({ translate }, timing))
        }
    }

    for (const section of new Set(covers.map(({ panel }) => panel.closest('section')))) {
        if (section) setStyle(section, 'content-visibility', 'visible')
    }

    Promise.all(running.map((animation) => animation.finished)).then(settle, noop)
}
