# 003 — Show follow-up tooltips with no animation at all

- **Status**: DONE
- **Commit**: e62685c (uncommitted tooltip code on `v2-site`)
- **Severity**: HIGH
- **Category**: Easing & duration (tooltip delay plus animation on every tooltip in a toolbar)
- **Estimated scope**: 2 files, ~8 lines
- **Depends on**: 001, 002

## Problem

After the first tooltip has opened, the page gets a `data-tip-warm` attribute and later tooltips skip the 350ms delay, but they still fade and slide in for 150ms while the previous one fades out. Toolbar buttons sit 2px apart (`gap-0.5`), so two tooltips are visible over each other for a moment while scanning. After the first tooltip, follow-ups must appear and disappear instantly.

```css
/* src/core/components/tools/components/tool-panel.css — current */
  :root[data-tip-warm] [data-tip]:is(:hover, :focus-visible)::after {
    transition-delay: 0ms;
  }
```

```ts
// src/core/components/tools/components/tip-warmth.tsx — current
const OPEN_DELAY_MS = 350;
...
      openTimer = window.setTimeout(() => root.setAttribute("data-tip-warm", ""), OPEN_DELAY_MS);
```

The attribute is set at 350ms, the exact moment the first tooltip starts its fade. Turning off transitions at that moment would cut the first tooltip's fade short, so the warm moment must move to after the first fade ends.

## Target

```css
  :root[data-tip-warm] [data-tip]::after,
  :root[data-tip-warm] [data-tip]:is(:hover, :focus-visible)::after {
    transition: none;
  }
```

```ts
const WARM_AFTER_MS = 500;
...
      openTimer = window.setTimeout(() => root.setAttribute("data-tip-warm", ""), WARM_AFTER_MS);
```

500ms = 350ms delay + 150ms entrance from plan 002. The 300ms cool-down (`COOL_DOWN_MS`) stays.

## Repo conventions to follow

- Standalone functions are `function` declarations; callbacks are arrow functions.
- No comments in code.

## Steps

1. In `tool-panel.css`, replace the `:root[data-tip-warm] ...` rule with the Target rule (both selectors, `transition: none`).
2. In `tip-warmth.tsx`, rename `OPEN_DELAY_MS` to `WARM_AFTER_MS`, set it to `500`, and update its single use.

## Boundaries

- Do NOT change `COOL_DOWN_MS` or the event listeners.
- Do NOT touch other tools or markup.
- If the code differs from the excerpts, STOP and report.

## Verification

- **Mechanical**: `bunx tsc --noEmit -p .` shows no errors in `src/core/components/tools`; `./node_modules/.bin/oxlint src/core/components/tools/components/tip-warmth.tsx` is clean; the production build passes.
- **Feel check** on `/tools/find-replace` (production build):
  - Hover Undo, wait: it fades in after 350ms and finishes its fade.
  - Slide to Redo and Reset: each tooltip swaps instantly, and two are never visible at once.
  - Leave the toolbar for more than 300ms, then hover again: the 350ms delay and fade are back.
  - Repeat with Tab between buttons: same behaviour.
- **Done when**: follow-up tooltips swap with no overlap and the first one still fades in completely.
