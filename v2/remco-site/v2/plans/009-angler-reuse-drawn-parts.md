# 009: Draw the angler's fixed details once and reuse them

- **Status**: DONE
- **Commit**: 2b016e3e (`src/app/prototypes/404/` is untracked, so the excerpts below are the source of truth)
- **Severity**: HIGH
- **Category**: Performance
- **Estimated scope**: 2 files, about 120 lines

## Problem

Every paint redraws vector details whose shape never changes. `bun plans/angler-work.ts` counts about 346 strokes, 159 fills, 1593 `lineTo` calls and 60 new `Path2D` objects per paint. All locations are in `src/app/prototypes/404/angler/motion.ts`:

- `drawNumerals` (160): three digits with 13 engraving lines each, clipped, with path strings parsed again every time.
- `drawEye` (203): the eyeball, 34 iris ticks and the pupil, per eye. Only the gaze offset and the eyelid change.
- `drawThroat` (132): 15 rings of 91 points. Only scale, width and opacity change.
- `drawPlankton` (74): 110 separate strokes and 96 separate dots in three colours.
- `drawPage` (271): the sheet of paper, rebuilt from six path strings.
- `drawRod` (255): the same path string parsed four times.

## Target

The same picture, with at most 130 strokes, 90 fills, 250 `lineTo` calls and 10 new `Path2D` objects per paint.

## Repo conventions to follow

`src/core/components/blog/utils/portrait/engraving.ts:591` draws the irises once into `sheet(60, 60)` and reuses the image. `pen.sheet(w, h)` makes a canvas at the right density, and `pen.begin(sheet)` puts x at its centre and y at its top.

## Steps

1. Add a local helper in `mountAngler`:

    ```ts
    function sprite(size: number, paintSprite: () => void) {
        const image = pen.sheet(size, size)
        pen.begin(image)
        pen.g.translate(0, size / 2)
        paintSprite()
        return image
    }

    function place(image: HTMLCanvasElement, size: number) {
        pen.g.drawImage(image, -size / 2, -size / 2, size, size)
    }
    ```

    Build all sprites in one function `createSprites()` called right after the layers exist. When plan 008 is done, call it inside `createStage` so a resize rebuilds them. `draw` already calls `pen.begin(art)` first, so the pen returns to the art by itself.

2. **Digits.** Make one 100 unit sprite for `FOUR` and one for `ZERO` with everything inside the loop of `drawNumerals` from `g.strokeStyle = INK` to the last `g.stroke(shape)`. `drawNumerals` keeps its `save`, `translate`, `rotate`, `scale` and `restore` and calls `place(image, 100)`.

3. **Eyes.** Make one 48 unit iris sprite with the jade disc, 34 ticks, pupil and two highlights, drawn around 0,0. In `drawEye`, inside the existing clip, translate to `px, py` and `place(iris, 48)`. Move the fixed glow and the three eyeball `arc` calls (`r + 6`, `r + 5`, `r + 2`) to the end of `skull()` in `engraving.ts`, inside `both(() => ...)` with x `EYE.x` and y `EYE.y`. Nothing is drawn between the head and the eyes, so the result is the same.

4. **Eyelids.** The five lid lines per eye have a constant shape. Build one `Path2D` per side holding all five, relative to `x` and `y + lid`, one for the CORAL lines (odd `j`) and one for the PINK lines (even `j`). Draw with `translate(x, y + lid)`.

5. **Throat rings.** Build 15 `Path2D` rings once, with points `cos(a) * 176 * wave, sin(a) * 92 * wave` and `wave = 1 + 0.045 * cos(a * 12 + i)`. Per paint: `save`, `translate(0, 296)`, `scale(r, r)`, stroke with width `(0.7 + 2 * r) / r`, `restore`. Skip a ring when `r < 0.04`.

6. **Plankton.** Group the 110 items by colour (3) and opacity rounded to 6 steps. Per group, collect all segments in one path and stroke once at `0.6 * level`, and collect all dots in one path (`moveTo(x + 1.2, y)` before each `arc`) and fill once at `level`. Reuse the group arrays between paints. Keep the 14 `star` calls.

7. **Page.** Make an 80 unit sprite with the six `line` calls and the pin `arc`. Keep the two glows live. Draw the 18 rays as two paths, one per colour.

8. **Rod.** Build one `Path2D` from the rod string per paint and pass it to `pen.paint(rod, color, width, 1)` four times, with the same colours, widths and dash as now.

## Boundaries

- Do NOT edit anything under `src/core/components/blog/`.
- Do NOT change colours, sizes, stroke widths, timing or draw order.
- Do NOT add dependencies, tests or code comments.
- If a step does not match the code, STOP and report.

## Verification

- **Mechanical**: typecheck, oxlint and `oxfmt --check` on `src/app/prototypes/404` pass, with the commands from plan 008.
- **Work**: `bun plans/angler-work.ts` stays within the target counts above.
- **Feel check** at `http://v2.localhost:3000/prototypes/404?v=3`, in dark and light mode, next to a screenshot from before the change:
    - Digits, eyes, lids, throat and paper look the same at 200% zoom. No soft or cut-off edges.
    - Both eyes follow the page smoothly, and both blink.
    - The plankton fades gradually. If you see steps in opacity, use 10 levels instead of 6.
    - During a bite the digits fade out and light up again.
- **Done when** the counts are met and nobody can tell the two versions apart.
