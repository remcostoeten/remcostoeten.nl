# 001 — Use the site's ease-out token for tooltips

- **Status**: DONE
- **Commit**: e62685c (the tooltip code is uncommitted on branch `v2-site`; match on the excerpts below, not line numbers)
- **Severity**: MEDIUM
- **Category**: Cohesion & tokens
- **Estimated scope**: 1 file, 3 lines

## Problem

The tool tooltips use the browser's built-in `ease-out`, while the rest of the site uses the strong curve token `--ease-out-quint`. Built-in `ease-out` is too weak for UI motion and makes tooltips feel unlike the buttons around them.

```css
/* src/core/components/tools/components/tool-panel.css:34 — current */
    transition:
      opacity 150ms ease-out,
      translate 150ms ease-out,
      filter 150ms ease-out;
```

## Target

```css
    transition:
      opacity 150ms var(--ease-out-quint),
      translate 150ms var(--ease-out-quint),
      filter 150ms var(--ease-out-quint);
```

`--ease-out-quint` is `cubic-bezier(0.23, 1, 0.32, 1)`.

## Repo conventions to follow

- The token is defined in `src/app/globals.css:43`: `--ease-out-quint: cubic-bezier(0.23, 1, 0.32, 1);`
- Exemplar: `src/app/globals.css:124` uses `scale 160ms var(--ease-out-quint);`
- Do not add a new token.

## Steps

1. In `src/core/components/tools/components/tool-panel.css`, inside the `[data-tip]::after` rule, replace the three `ease-out` keywords with `var(--ease-out-quint)` exactly as in Target.

## Boundaries

- Only the `transition` declaration of `[data-tip]::after` changes.
- Do NOT touch `.tool-panel`, markup or `tip-warmth.tsx`.
- If the excerpt does not match, STOP and report.

## Verification

- **Mechanical**: `grep -n "ease-out-quint" src/core/components/tools/components/tool-panel.css` shows 3 hits; `grep -n " ease-out" ` on that file shows none.
- **Feel check**: open `/tools/find-replace` (production build: `bunx next build && bunx next start`), hover an icon button and wait. In DevTools Animations panel at 10% speed the tooltip should rise fast and settle softly, with no linear-looking tail.
- **Done when**: the three easings use the token and the build passes.
