---
title: 'My footer cost 9 ms a frame, so I moved it to a worker'
publishedAt: '2026-12-18'
summary: 'The animated Lemmer scene in my footer took up to 15 ms of main thread per frame. Small optimisations did nothing, because the cost was a canvas copy. Moving the whole scene into a Web Worker with an OffscreenCanvas brought it to zero.'
tags: ['Performance', 'Canvas', 'Web Workers', 'Engineering']
topic: 'Engineering'
author: 'Remco Stoeten'
slug: 'footer-scene-in-a-worker'
draft: true
---

The footer of this site is a hand-drawn night scene of Lemmer: houses, a steam pumping station, boats, weather and a reflection in the water. It's about 2,500 lines of canvas code. It already ran at 30 frames per second, and only while the footer was on screen.

Still, scrolling to the footer felt heavier than the rest of the page. So I measured it.

## The numbers

In Chrome on my own GPU, one frame of the scene cost the main thread 9.3 ms on average, and 15 ms at the 95th percentile. At 30 fps that's close to a third of the main thread, gone to a footer.

The profile pointed at one line: `drawImage` inside the water reflection.

## The obvious suspect was wrong

The reflection draws the scene upside down in strips of 4 px, each shifted a little to make waves. That's about 200 `drawImage` calls per frame, so I assumed the strips were the problem.

They weren't. I timed every call. All strips together cost 0.12 ms. The **first** `drawImage` of each frame cost 5.8 ms.

The scene draws into a hidden canvas first, and the reflection copies from it. Canvas 2D records your draw calls and runs them later. The first time you read from that hidden canvas, the browser has to finish all the drawing for it right there, on the main thread. The cost shows up on the copy, not on the drawing.

To check that, I wrote the smallest version I could: one canvas of 1400 × 278, 600 small rectangles, copied into a second canvas. That alone cost 1.3 to 1.6 ms per frame.

## What didn't help

- Strips of 8 px instead of 4 px: 6.7 ms. Fewer copies, same flush.
- Redrawing the scene every other frame: maybe 30% less, but the numbers were noisy, and the moving parts would update at 15 fps.
- An `OffscreenCanvas` as the hidden buffer, still on the main thread: 7.8 ms. Worse.

The work had to happen. It just didn't have to happen on the main thread.

## Moving it to a worker

`canvas.transferControlToOffscreen()` hands a visible canvas to a worker. The worker draws, and the browser shows the result without the page doing anything.

The scene code barely changed. `document.createElement("canvas")` became `new OffscreenCanvas(1, 1)`, and the types changed with it. What changed was who owns what:

- The **worker** owns all drawing, the weather, the clicks on the bridge and the water ripples.
- The **page** keeps everything that is DOM: the clock, the weather button and the footer content that slides in. It forwards scroll, size, visibility and pointer positions with `postMessage`.
- The worker sends one thing back: which cursor to show.

```ts title="lemmer-host.ts"
const worker = new Worker(new URL('./lemmer-worker.ts', import.meta.url), { type: 'module' })
const offscreen = canvas.transferControlToOffscreen()
worker.postMessage({ type: 'init', canvas: offscreen, weather, reduced }, [offscreen])
```

## Three things that bit me

1. **You can transfer a canvas only once.** React runs effects again, and a second `transferControlToOffscreen()` throws. I keep the worker in a `WeakMap` keyed by the canvas and send it a new `init` instead.
2. **A worker has its own clock.** `performance.now()` in the worker starts when the worker starts, so every timestamp has to come from the worker, not from the page.
3. **`requestAnimationFrame` in workers isn't everywhere yet.** I fall back to a 16 ms `setTimeout` where it's missing.

## Result

With the footer on screen, the page holds 60 fps. The longest gap on the main thread went from 12.8 ms to 6.6 ms, and the scene itself costs the page nothing. Same scene, same animation, different thread.

If a canvas animation feels heavy and the profiler blames `drawImage`, check whether you're paying for a flush. Then ask whether that canvas needs the main thread at all.
