# 002 — Make tooltip exits opacity-only and faster

- **Status**: DONE
- **Commit**: e62685c (uncommitted tooltip code on `v2-site`)
- **Severity**: LOW
- **Category**: Easing & duration
- **Estimated scope**: 1 file, ~10 lines
- **Depends on**: 001

## Problem

When the pointer leaves, the tooltip runs the full entrance in reverse: it slides 3px back down and blurs over 150ms. An exit should be quicker and simpler than the entrance; the slide and blur on exit draw attention to something the user is done with.

```css
/* src/core/components/tools/components/tool-panel.css — [data-tip]::after, after plan 001 */
    transition:
      opacity 150ms var(--ease-out-quint),
      translate 150ms var(--ease-out-quint),
      filter 150ms var(--ease-out-quint);

/* [data-tip]:is(:hover, :focus-visible)::after — current */
  [data-tip]:is(:hover, :focus-visible)::after {
    opacity: 1;
    filter: none;
    translate: -50% 0;
    transition-delay: 350ms;
  }
```

## Target

The base rule describes the exit: opacity fades in 100ms, and translate and filter reset instantly only after the fade has finished, so the tooltip does not jump while it is still visible. The shown rule carries the entrance timing.

```css
  /* inside [data-tip]::after */
    transition:
      opacity 100ms var(--ease-out-quint),
      translate 0s linear 100ms,
      filter 0s linear 100ms;

  [data-tip]:is(:hover, :focus-visible)::after {
    opacity: 1;
    filter: none;
    translate: -50% 0;
    transition:
      opacity 150ms var(--ease-out-quint) 350ms,
      translate 150ms var(--ease-out-quint) 350ms,
      filter 150ms var(--ease-out-quint) 350ms;
  }
```

## Repo conventions to follow

- Curve token: `--ease-out-quint` from `src/app/globals.css:43`.
- Keep everything inside the existing `@layer components` block.

## Steps

1. Replace the `transition` declaration in `[data-tip]::after` with the exit transition from Target.
2. In `[data-tip]:is(:hover, :focus-visible)::after`, replace `transition-delay: 350ms;` with the full entrance `transition` from Target.
3. Leave the `:root[data-tip-warm] ...` rule as it is (plan 003 replaces it).

## Boundaries

- Do NOT change the align rules (`data-tip-align`), positions, colours or font.
- Do NOT touch `tip-warmth.tsx`.
- If the code differs from the excerpts, STOP and report.

## Verification

- **Mechanical**: the production build passes.
- **Feel check** at 10% speed in the DevTools Animations panel on `/tools/find-replace`:
  - Entering: still waits 350ms, then rises 3px and unblurs in 150ms.
  - Leaving: only fades, in 100ms; it does not move down or blur while visible.
  - Hover again during the fade-out: it fades back in from where it is, without restarting from zero.
- **Done when**: exits fade only and entrances look exactly as before.
