---
title: '371 divs, one canvas'
publishedAt: '2026-12-18'
summary: 'My GitHub contribution heatmap animated every cell with its own CSS transition. I rebuilt it as a single canvas with the same animation, the same tooltip and the same keyboard navigation.'
tags: ['Performance', 'Canvas', 'Animation', 'Engineering']
topic: 'Engineering'
author: 'Remco Stoeten'
slug: 'heatmap-371-divs-to-one-canvas'
draft: true
---

The activity section on my homepage has a GitHub style contribution heatmap: a year of days, coloured by how much I committed. When it scrolls into view, the cells pop in at random.

I liked the animation. I didn't like how the page felt while it ran.

## How it was built

Every day was an `<i>` element in a CSS grid: 371 of them. Each had a transition on `opacity` and `transform`, and a random `--d` for its delay.

`opacity` and `transform` are the cheap properties to animate, so on paper this was fine. The catch is the count. While a transition runs, the browser promotes the element to its own compositor layer. 371 elements animating at once means up to 371 layers, each with its own memory, all for a grid of small squares.

## One canvas instead

Now the heatmap is one `<canvas>`. A `requestAnimationFrame` loop draws every cell and stops when the last one has finished.

The animation is the same, but computed by hand:

- Each cell gets a delay of `Math.random() ** 1.6 * 900` ms. The power pushes most delays toward the start, so the grid fills fast and the last few cells trickle in.
- Each cell fades in over 360 ms and scales in over 520 ms on `cubic-bezier(0.34, 1.56, 0.64, 1)`, which overshoots a little. Canvas has no easing functions, so I solve the bezier in JavaScript by bisection.
- The colour comes from `getComputedStyle(canvas).color`. Each level is that colour at a fixed alpha, from 0.06 for no commits to 0.88 for the busiest days. A `MutationObserver` on the `dark` class redraws when the theme changes.

## What canvas takes away

A grid of elements gives you hover, focus and accessibility for free. A canvas gives you pixels, so I rebuilt those:

- **Hover**: `offsetX` and `offsetY` divided by the cell size give the column and row. A pointer in the gap between cells counts as no cell.
- **Keyboard**: the canvas has `tabIndex={0}`. The arrow keys move a highlighted cell, and Home and End jump to the first and last day.
- **Screen readers**: the canvas has `role="img"` with a label, and an `aria-live` region reads the focused day, such as "35 contributions · Wed 10 Jun".

## Did it help?

Honestly, on my desktop I can't tell. The frame times before and after were the same: 16.8 ms at the 95th percentile, which is just the 60 Hz frame. A fast GPU doesn't care about 371 layers.

The difference is in what the page asks of a slow phone: one canvas instead of hundreds of layers. I haven't measured that on a real phone yet, so I won't put a number on it.
