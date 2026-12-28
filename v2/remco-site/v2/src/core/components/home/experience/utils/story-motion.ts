type Row = {
    node: HTMLElement
    fill: HTMLElement | null
    mark: HTMLElement | SVGElement | null
    logo: HTMLElement | null
    glow: HTMLElement | null
    top: number
    height: number
    railTop: number
}

export type StoryList = HTMLElement & { storyStop?: () => void }

/**
 * @name startStory
 * @description Paints the experience timeline from the scroll position: logo focus, rail glow and progress. It also runs as an inline script before hydration, so it may not use anything from outside its own body.
 * @example const stop = startStory(document.getElementById('story') as StoryList);
 */
export function startStory(list: StoryList) {
    const markPop: Keyframe[] = [
        { scale: 0.82, rotate: '-8deg', opacity: 0.5, filter: 'blur(1px)' },
        { scale: 1, rotate: '0deg', opacity: 1, filter: 'blur(0)' }
    ]
    const rows: Row[] = Array.from(list.querySelectorAll<HTMLElement>(':scope > .job'), (node) => ({
        node,
        fill: node.querySelector<HTMLElement>('.job-fill'),
        mark: node.querySelector<SVGElement>('.job-mark'),
        logo: node.querySelector<HTMLElement>('.job-logo'),
        glow: node.querySelector<HTMLElement>('[data-rail-glow]'),
        top: 0,
        height: 0,
        railTop: 0
    }))
    const written = new Map<HTMLElement, string>()
    let dirty = true
    let frame = 0
    let active = false
    let loaded = document.readyState === 'complete'
    let settled = false
    let settle = 0
    let restY = 0
    let scrolled = false

    function isStill() {
        return (
            document.documentElement.dataset.motion === 'paused' ||
            matchMedia('(prefers-reduced-motion: reduce)').matches
        )
    }

    function write(node: HTMLElement | null, name: string, value: string) {
        if (!node || written.get(node) === `${name}:${value}`) return
        written.set(node, `${name}:${value}`)
        node.style.setProperty(name, value)
    }

    function focusOf(top: number, height: number, line: number) {
        const reach = innerHeight * 0.45
        const distance = Math.max(0, top - line, line - top - height)
        const t = Math.min(1, distance / reach)
        return 1 - t * t * (3 - 2 * t)
    }

    function paint() {
        frame = 0
        const origin = list.getBoundingClientRect().top
        const line = innerHeight * 0.6 - origin
        if (dirty) {
            for (const row of rows) {
                row.top = row.node.offsetTop - list.offsetTop
                row.height = row.node.offsetHeight
                const rail = row.glow?.parentElement
                if (rail) row.railTop = row.top + rail.offsetTop
            }
            dirty = false
        }
        if (settled && Math.abs(scrollY - restY) > 24) scrolled = true
        let measured = false
        for (const row of rows) {
            if (row.height === 0) continue
            measured = true
            if (row.glow) {
                const y = Math.round(
                    Math.max(
                        -144,
                        Math.min(row.top + row.height - row.railTop, line - row.railTop - 72)
                    )
                )
                write(row.glow, 'transform', `translateY(${y}px)`)
                write(
                    row.glow.firstElementChild as HTMLElement | null,
                    'transform',
                    `translateY(${-(y % 8)}px)`
                )
            }
            const progress = Math.min(1, Math.max(0, (line - row.top) / row.height))
            write(row.fill, 'transform', `scaleY(${progress.toFixed(3)})`)
            const focus = focusOf(row.top, row.height, line)
            write(row.logo, '--f', focus.toFixed(1))
            const logoTop = origin + row.top
            const onScreen = logoTop > 0 && logoTop < innerHeight
            row.logo?.toggleAttribute('data-lit', scrolled && onScreen && focus > 0.85)
            const now = progress > 0 && progress < 1
            if (now && settled && !isStill() && !row.node.hasAttribute('data-now'))
                row.mark?.animate(markPop, {
                    duration: 520,
                    easing: 'cubic-bezier(0.34, 1.3, 0.64, 1)'
                })
            row.node.toggleAttribute('data-now', now)
            row.node.toggleAttribute('data-done', progress >= 1)
        }
        if (measured && loaded && !settled && !settle)
            settle = requestAnimationFrame(() => {
                settled = true
                restY = scrollY
                list.setAttribute('data-ready', '')
            })
    }

    function schedule() {
        frame ||= requestAnimationFrame(paint)
    }

    function onLoad() {
        loaded = true
        dirty = true
        schedule()
    }

    function listen(on: boolean) {
        if (on === active) return
        active = on
        if (on) {
            addEventListener('scroll', schedule, { passive: true })
            addEventListener('resize', schedule)
        } else {
            removeEventListener('scroll', schedule)
            removeEventListener('resize', schedule)
        }
        schedule()
    }

    const sizes = new ResizeObserver(() => {
        dirty = true
        if (active || !settled) schedule()
    })
    for (const row of rows) sizes.observe(row.node)

    const near = new IntersectionObserver(([entry]) => listen(entry.isIntersecting), {
        rootMargin: '50% 0px'
    })
    near.observe(list)
    const live = new IntersectionObserver(([entry]) =>
        list.toggleAttribute('data-live', entry.isIntersecting)
    )
    live.observe(list)

    if (!loaded) addEventListener('load', onLoad, { once: true })
    schedule()

    function stop() {
        sizes.disconnect()
        near.disconnect()
        live.disconnect()
        removeEventListener('scroll', schedule)
        removeEventListener('resize', schedule)
        removeEventListener('load', onLoad)
        cancelAnimationFrame(frame)
        cancelAnimationFrame(settle)
        list.storyStop = undefined
    }

    list.storyStop = stop
    return stop
}
