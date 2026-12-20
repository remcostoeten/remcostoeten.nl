---
title: 'My homepage loaded out of order'
publishedAt: '2026-12-18'
summary: 'Section three of my homepage appeared before section two, because the entrance animation waited for React to hydrate. Starting the entrance in CSS and leaving JavaScript only what sits below the fold fixed the order.'
tags: ['Animation', 'Next.js', 'CSS', 'Engineering']
topic: 'Engineering'
author: 'Remco Stoeten'
slug: 'page-load-out-of-order'
draft: true
---

Every section on my homepage fades and rises in when it comes into view. That was the idea, anyway. What I actually saw on load: the intro, then a blank hole, then the section below the hole, and only then the section that belonged in the hole.

## What was going on

I recorded when each section started its entrance, in the dev server at 1440 × 900:

- 449 ms: the intro starts its entrance.
- 2147 ms: the Stack section, directly under the intro, starts.

For 1.7 seconds the Stack section was invisible. Meanwhile the Experience section below it was fully there.

The intro animated from plain CSS. Every other section was a `RevealSection`: hidden with `opacity: 0` until an `IntersectionObserver` gave it a `data-shown` attribute. That observer starts in a `useEffect`, so it can't run before React has hydrated the page. On a slow phone that wait gets longer, not shorter.

Experience wasn't a `RevealSection` at all, so it skipped the entrance and showed immediately. That's why section three beat section two. It also explained a bug I hadn't noticed: the line under the "Experience" heading only draws on `data-shown`, so it had never appeared.

## The fix: CSS first, JavaScript for the rest

I flipped the default. Every section now plays its entrance from CSS at first paint, staggered by its position in the page:

```css
main > section:nth-of-type(2) {
    --reveal-i: 1;
}
main > section:nth-of-type(3) {
    --reveal-i: 2;
}
main > section:nth-of-type(n + 4) {
    --reveal-i: 3;
}

[data-reveal]:not([data-pending]) {
    animation: ps-reveal 500ms var(--ease-out-quint) calc(var(--reveal-i, 0) * 80ms) both;
}
```

After hydration, each section checks where it is. If it's on screen or already scrolled past, it does nothing. If it's still below the viewport, it hides itself with `data-pending` and waits for the observer:

```tsx
if (node.getBoundingClientRect().top < innerHeight) {
    node.setAttribute('data-shown', '')
    return
}
node.setAttribute('data-pending', '')
```

Hiding something below the fold is safe: nobody sees it disappear.

Two details:

- The intro only moves, it never fades. It holds the main text of the page, and an element at `opacity: 0` doesn't count as painted for Largest Contentful Paint.
- Experience became a `RevealSection` like its neighbours, so its heading line finally draws.

## Result

Intro at 0 ms, Stack at 80 ms, Experience at 160 ms, all before React is done. The order is the document order, on every device, whether JavaScript is fast or slow.

It also fixed a bug I hadn't seen: reload halfway down the page, and the sections above you used to stay blank, because they never intersected while you scrolled up. Now they're simply shown.
