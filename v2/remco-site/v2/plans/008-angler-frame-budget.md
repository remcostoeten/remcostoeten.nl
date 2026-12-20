# 008: Cap the angler's frame rate and match its canvas to the screen

- **Status**: DONE
- **Commit**: 2b016e3e (`src/app/prototypes/404/` and `utils/portrait/` are untracked, so the excerpts below are the source of truth)
- **Severity**: HIGH
- **Category**: Performance
- **Estimated scope**: 2 files, about 25 lines

## Problem

The 404 anglerfish paints on every display refresh. On a 144 Hz monitor that is 144 full paints per second.

```ts
// src/app/prototypes/404/angler/motion.ts:377 (current)
function tick(now: number) {
    frame = 0
    if (!visible || document.hidden) return
    advance(last ? Math.min(0.033, (now - last) / 1000) : 0)
    last = now
    draw()
    wake()
}
```

It also always paints 1600 by 1000 pixels. At 716 CSS pixels wide and a device pixel ratio of 1, that is five times more pixels than the screen shows.

```tsx
// src/app/prototypes/404/angler/angler.tsx:43 (current)
height={HEIGHT * MAX_DENSITY}
...
width={WIDTH * MAX_DENSITY}
```

## Target

- At most about 72 paints per second at any refresh rate.
- The canvas takes the width it is shown at times the device pixel ratio, rounded up to 16, between 400 and 1600 pixels.

## Repo conventions to follow

The portrait hero already does both. Copy it: `sharpWidth`, `WIDTH_STEP`, `MIN_FRAME_MS`, `createStage` and `resize` in `src/core/components/blog/utils/portrait/engine.ts`. `createPen` derives its density from the canvas width, so the width must be set before `createPen` runs.

Use `MIN_FRAME_MS = 12.5` here, not the portrait's 15. At 75 Hz a frame takes 13.3 ms, so 15 would drop it to 37 paints per second. 12.5 gives 60, 75, 60 and 72 paints at 60, 75, 120 and 144 Hz.

## Steps

1. In `angler.tsx`, set `height={HEIGHT}` and `width={WIDTH}` and remove `MAX_DENSITY` from the import.
2. In `motion.ts`, import `MAX_DENSITY` from `@/core/components/blog/data/portrait-scene` and add above `mountAngler`:

    ```ts
    const MIN_FRAME_MS = 12.5
    const WIDTH_STEP = 16

    function sharpWidth(art: HTMLCanvasElement) {
        const pixels = Math.ceil((art.clientWidth * devicePixelRatio) / WIDTH_STEP) * WIDTH_STEP
        return clamp(pixels, WIDTH / 2, WIDTH * MAX_DENSITY)
    }
    ```

3. In `mountAngler`, replace the lines that create `pen`, `layers` and the destructured pen helpers with:

    ```ts
    function createStage() {
        art.width = sharpWidth(art)
        art.height = (art.width / WIDTH) * HEIGHT
        const pen = createPen(art, font)
        return { pen, layers: createEngraving(pen) }
    }

    let { pen, layers } = createStage()
    let { arc, dot, glow, line, segment, star, stroke } = pen

    function resize() {
        if (sharpWidth(art) <= art.width) return
        ;({ pen, layers } = createStage())
        ;({ arc, dot, glow, line, segment, star, stroke } = pen)
        draw()
    }
    ```

4. In `tick`, add this line after the visibility check:

    ```ts
    if (last && now - last < MIN_FRAME_MS) return wake()
    ```

5. Next to the other listeners add `window.addEventListener('resize', resize, { signal })`.

## Boundaries

- Do NOT edit anything under `src/core/components/blog/`. Another thread works there.
- Do NOT change the look, timing constants or the bite sequence.
- Do NOT add dependencies, tests or code comments.
- If the code does not match the excerpts, STOP and report.

## Verification

- **Mechanical**, from the v2 root: `node_modules/.bin/tsc --noEmit -p .`, `node_modules/.bin/oxlint src/app/prototypes/404` and `node_modules/.bin/oxfmt --check src/app/prototypes/404` all pass.
- **Work**: `bun plans/angler-work.ts 716 1 144` prints 72 paints per second and art 720x450. With `... 716 1 75` it prints 75.
- **Feel check** at `http://v2.localhost:3000/prototypes/404?v=3`:
    - Lines and the 404 are as sharp as before. Zoom to 200% and they stay sharp.
    - The page on the line still follows the pointer without visible stutter.
    - A click still plays the whole bite: snap, chew, reopen, new page.
- **Done when** the counts match and the feel check passes.
