# 005: Reveal the first viewport with CSS, in document order

- **Status**: DONE
- **Commit**: b850804
- **Severity**: HIGH
- **Category**: Cohesion & tokens (entrance order), Performance (entrance waits on hydration)
- **Estimated scope**: 3 files, about 40 lines

## Problem

On the home page only the intro animates from CSS. Every other `RevealSection` is hidden (`opacity: 0`) from first paint until React has hydrated it and its IntersectionObserver fires. Sections that are already on screen at load therefore wait for JavaScript, and the page reveals out of order:

- Measured on `localhost:3431/` at 1440x900 in `next dev`: the intro starts its entrance at 449ms, while the Stack section (second section, directly under the intro) stays an empty hole until it gets `data-shown` at 2147ms. In a production build the gap is shorter but still equals the hydration time, and it grows on slow phones.
- During that gap the Experience section _below_ Stack is already fully visible (see plan 006), so the user sees section 3 before section 2.
- The header underline of each section (`.ps-head::after`) only draws after `data-shown`, so it also starts after hydration instead of with its section.
- Bonus bug: on a restored scroll position, sections above the viewport never intersect, so they stay hidden until you scroll back up past them.

Current code:

```css
/* src/core/components/shell/shell.css:198-220, current */
[data-reveal] {
    transition:
        opacity 400ms var(--ease-out-quint),
        transform 500ms var(--ease-out-quint);
    transition-delay: var(--reveal-delay, 0ms);
}

@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
    [data-reveal]:not([data-shown]):not(main > section:first-of-type) {
        opacity: 0;
        transform: translateY(8px);
    }

    main > section:first-of-type[data-reveal] {
        animation: ps-reveal 500ms var(--ease-out-quint) both;
    }
}

@keyframes ps-reveal {
    from {
        transform: translateY(8px);
    }
}
```

```tsx
// src/core/components/ui/reveal-section.tsx:36-47, current
export function RevealSection(props: Props) {
    const ref = useRef<HTMLElement>(null)

    useEffect(() => {
        const node = ref.current
        if (!node) return
        const reveal = revealObserver()
        reveal.observe(node)
        return () => reveal.unobserve(node)
    }, [])

    return <section {...props} data-reveal ref={ref} />
}
```

```css
/* src/app/globals.css:176-191, current */
.ps-head::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 1px;
    background: var(--color-border-subtle);
    transform: scaleX(0);
    transform-origin: left;
    transition: transform 1000ms var(--ease-out-quint) 140ms;
}

.ps-sec[data-shown] .ps-head::after {
    transform: none;
}
```

## Target

Invert the default. Every `[data-reveal]` section plays its entrance from CSS at first paint, staggered by its position in `<main>`, with no JavaScript involved. After hydration, `RevealSection` looks at where it is:

- Section top above the viewport bottom (on screen, or already scrolled past): it sets `data-shown` and does nothing else.
- Section below the viewport: it sets `data-pending`, which hides it (it is off screen, so nobody sees that), and the existing IntersectionObserver reveals it on scroll with the existing transition.

Values (all from the existing tokens and durations; do not change them):

- Entrance: `500ms var(--ease-out-quint)` (`--ease-out-quint: cubic-bezier(0.23, 1, 0.32, 1)`, defined in `src/app/globals.css:43`), from `opacity: 0; transform: translateY(8px)`.
- The intro (first section) keeps a transform-only entrance, because it holds the LCP text and must not start at `opacity: 0`.
- Stagger: `80ms` per section in document order, capped at the fourth section: intro 0ms, Stack 80ms, Experience 160ms, every later section 240ms.
- Header underline: `1000ms var(--ease-out-quint)`, starting `140ms` after its section's entrance delay.

Target CSS for `src/core/components/shell/shell.css` (replaces lines 198-220 shown above):

```css
[data-reveal] {
    transition:
        opacity 400ms var(--ease-out-quint),
        transform 500ms var(--ease-out-quint);
    transition-delay: var(--reveal-delay, 0ms);
}

main > section:nth-of-type(2) {
    --reveal-i: 1;
}

main > section:nth-of-type(3) {
    --reveal-i: 2;
}

main > section:nth-of-type(n + 4) {
    --reveal-i: 3;
}

[data-reveal]:not([data-pending]) .ps-head::after {
    transform: none;
}

@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
    [data-reveal]:not([data-pending]) {
        animation: ps-reveal 500ms var(--ease-out-quint) calc(var(--reveal-i, 0) * 80ms) both;
    }

    main > section:first-of-type[data-reveal] {
        animation-name: ps-rise;
    }

    [data-reveal]:not([data-pending]) .ps-head::after {
        animation: ps-line 1000ms var(--ease-out-quint) calc(var(--reveal-i, 0) * 80ms + 140ms) both;
    }

    [data-reveal][data-pending]:not([data-shown]) {
        opacity: 0;
        transform: translateY(8px);
    }
}

@keyframes ps-rise {
    from {
        transform: translateY(8px);
    }
}

@keyframes ps-reveal {
    from {
        opacity: 0;
        transform: translateY(8px);
    }
}

@keyframes ps-line {
    from {
        transform: scaleX(0);
    }
}
```

Target effect in `src/core/components/ui/reveal-section.tsx`:

```tsx
export function RevealSection(props: Props) {
    const ref = useRef<HTMLElement>(null)

    useEffect(() => {
        const node = ref.current
        if (!node) return
        if (node.getBoundingClientRect().top < innerHeight) {
            node.setAttribute('data-shown', '')
            return
        }
        node.setAttribute('data-pending', '')
        const reveal = revealObserver()
        reveal.observe(node)
        return () => reveal.unobserve(node)
    }, [])

    return <section {...props} data-reveal ref={ref} />
}
```

`src/app/globals.css:176-191` stays as it is. It still drives the underline for pending sections (`scaleX(0)` until `data-shown`, then the 1000ms transition) and for the static `data-shown=""` sections on other pages.

## Repo conventions to follow

- Easing token: `var(--ease-out-quint)` from `src/app/globals.css:43`. Do not type the cubic-bezier inline.
- Motion is gated with `@media (scripting: enabled) and (prefers-reduced-motion: no-preference)`, as the current block in `shell.css:205` does. Keep everything that hides content or moves it inside that media query.
- Attribute state uses empty-string data attributes (`data-shown=""`), set with `setAttribute(name, "")`, as `revealObserver()` in `reveal-section.tsx:19` does.
- Standalone functions are `function` declarations, callbacks are arrow functions, and there are no comments.

## Steps

1. In `src/core/components/shell/shell.css`, replace lines 198-220 (the `[data-reveal]` rule, the `@media` block and `@keyframes ps-reveal`, exactly as quoted in Problem) with the target CSS block above.
2. In `src/core/components/ui/reveal-section.tsx`, replace the `useEffect` body inside `RevealSection` with the target effect above. Leave `revealObserver()`, `STAGGER_MS` and the JSDoc unchanged.
3. Update the JSDoc `@description` of `RevealSection` to: `Section that plays its entrance from CSS at first paint. After hydration, a section that is still below the viewport hides itself and fades in once it scrolls into view.`
4. Do not edit `src/app/globals.css`.

## Boundaries

- Do NOT touch `intro.tsx`, `experience.tsx` (plan 006 handles Experience), or any section's own inner animations (tiles, git graph, timeline, heatmap).
- Do NOT change durations, the easing token, `STAGGER_MS` or the IntersectionObserver `rootMargin`.
- Do NOT remove the `data-shown=""` attributes on other pages.
- Do NOT add dependencies or new tokens.
- If the code at the quoted lines differs from the excerpts (drift since b850804), STOP and report instead of improvising.

## Verification

- **Mechanical**: from `v2/remco-site/v2`, run `bunx oxlint src/core/components/ui src/core/components/shell`, `bunx oxfmt --check src/core/components/ui/reveal-section.tsx src/core/components/shell/shell.css` and `bunx tsc --noEmit -p .`. Expect no errors for these files.
- **Feel check**: open `/` at 1440x900 with the cache disabled, using a running dev server.
    - Throttle the CPU 6x in DevTools (Performance panel) and reload. The intro, then Stack, then Experience (after plan 006) enter top to bottom about 80ms apart, before hydration finishes. There is never a blank hole under the intro.
    - Each section's header underline draws from left to right shortly after its section starts moving, in the same top-to-bottom order.
    - Scroll down slowly after load. Projects, Resources and Activity still fade and rise in as they reach the viewport, exactly as before.
    - Scroll halfway, reload, and let the browser restore the scroll position. Sections above and inside the viewport are visible; nothing stays blank when you scroll back up.
    - In the Animations panel at 10% playback, the intro only moves (it never fades from 0), and Stack fades and rises over 500ms.
    - Turn on `prefers-reduced-motion: reduce` in the Rendering panel and reload. Every section is visible immediately with no movement.
    - Check the console: there are no hydration warnings.
- **Done when**: with 6x CPU throttling, a screenshot taken 300ms after navigation shows the Stack section's content (it may still be part way through its fade), and the order of entrances matches document order.
