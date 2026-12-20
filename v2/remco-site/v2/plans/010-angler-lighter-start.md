# 010: Crop the angler's layers and build them in slices

- **Status**: DONE
- **Commit**: 2b016e3e (`src/app/prototypes/404/` is untracked, so the excerpts below are the source of truth)
- **Severity**: MEDIUM
- **Category**: Performance
- **Estimated scope**: 3 files, about 60 lines

## Problem

`createEngraving` draws everything in one go on the main thread: 26,600 line points for the water rings, some 1,400 fills and noise for 576,000 pixels. The page cannot respond to input until it is done.

```ts
// src/app/prototypes/404/angler/engraving.ts:380 (current)
water()
fins()
skull()
mandible()

return { sky, crown, fin, head, jaw, grain }
```

The crown, fin, head and jaw layers are each as large as the whole art, while they fill 11 to 25% of it. Each paint therefore copies 2.8 million square units, of which 1.2 million are useful, and the empty pixels take memory.

## Target

- No single task of the build draws more than one layer.
- Layers have only the size they need, in art units:

| Layer | x    | y   | w   | h   |
| ----- | ---- | --- | --- | --- |
| crown | -250 | 0   | 500 | 200 |
| fin   | 150  | 205 | 190 | 230 |
| head  | -185 | 60  | 370 | 240 |
| jaw   | -200 | 245 | 400 | 210 |

`sky` and `grain` stay full size.

## Repo conventions to follow

`blitRegion` in `src/core/components/blog/utils/portrait/pen.ts` shows the same idea for the portrait: copy only the region that has content. `pen.sheet(w, h)` sizes a canvas at the right density.

## Steps

1. In `engraving.ts`, add a type and helper inside `createEngraving`, and create the four layers with it using the table:

    ```ts
    type Layer = { image: HTMLCanvasElement; x: number; y: number; w: number; h: number }

    function layer(x: number, y: number, w: number, h: number): Layer {
        return { image: pen.sheet(w, h), x, y, w, h }
    }

    function open({ image, x, y, w }: Layer) {
        begin(image)
        pen.g.translate(-(x + w / 2), -y)
    }
    ```

    Replace `begin(crown)`, `begin(fin)`, `begin(head)` and `begin(jaw)` with `open(...)`. The drawing code stays the same, because the translate restores the original coordinates.

2. In `motion.ts`, add `stampLayer({ image, x, y, w, h })`, which calls `pen.g.drawImage(image, x, y, w, h)`, and use it for crown, fin, head and jaw. Keep `stamp` for `sky` and `grain`.

3. Split `water()` into `water()` and `noise()`, with the noise code (from `const noise = context(grain)`) in the second. Keep the order, so the seeded random numbers stay the same.

4. Make `createEngraving` async and yield between layers:

    ```ts
    function nextTask() {
        return new Promise<void>((resolve) => setTimeout(resolve, 0))
    }

    for (const step of [water, noise, fins, skull, mandible]) {
        step()
        await nextTask()
    }
    ```

5. Make `mountAngler` async, and the stage creation with it. In `angler.tsx`, await it and tear down directly when the component is already gone:

    ```ts
    const stop = await mountAngler(canvas, font)
    if (!active) return stop()
    unmount = stop
    setReady(true)
    ```

    When plan 008 is done, its `resize` becomes async too. Build the new stage fully before replacing the old one, and only then set `art.width` and `art.height`, so the art never goes blank. Ignore a resize while one is being built.

## Boundaries

- Do NOT edit anything under `src/core/components/blog/`.
- Do NOT change what any layer looks like.
- Do NOT move the work to a Worker. That needs changes to the shared pen.
- Do NOT add dependencies, tests or code comments.
- If a step does not match the code, STOP and report.

## Verification

- **Mechanical**: typecheck, oxlint and `oxfmt --check` on `src/app/prototypes/404` pass.
- **Work**: `bun plans/angler-work.ts` reports less canvas memory than before this plan. At the same art size, the four cropped layers together take about 20% of what they took.
- **Feel check** at `http://v2.localhost:3000/prototypes/404?v=3`:
    - No fin, tooth, dot or barbel is cut off, at rest and during the bite. If one is, enlarge that box by 10 units on that side.
    - The art fades in once, complete, with no half-built fish.
    - Switching quickly between the three variants gives no console errors.
    - In a DevTools performance recording of the page load, the engraving shows up as separate tasks.
- **Done when** all of the above hold.
