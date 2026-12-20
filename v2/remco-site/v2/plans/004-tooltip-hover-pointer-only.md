# 004 — Show tooltips on hover only for a fine pointer

- **Status**: DONE
- **Commit**: e62685c (uncommitted tooltip code on `v2-site`)
- **Severity**: MEDIUM
- **Category**: Accessibility (ungated `:hover`)
- **Estimated scope**: 1 file, ~15 lines
- **Depends on**: 002

## Problem

On touch screens a tap triggers `:hover`. After tapping an icon button the tooltip appears and stays until the user taps elsewhere, covering nearby controls.

```css
/* src/core/components/tools/components/tool-panel.css — after plan 002 */
[data-tip]:is(:hover, :focus-visible)::after {
    opacity: 1;
    filter: none;
    translate: -50% 0;
    transition:
        opacity 150ms var(--ease-out-quint) 350ms,
        translate 150ms var(--ease-out-quint) 350ms,
        filter 150ms var(--ease-out-quint) 350ms;
}

[data-tip][data-tip-align]:is(:hover, :focus-visible)::after {
    translate: 0 0;
}
```

## Target

Keyboard focus shows the tooltip everywhere; hover only shows it with a mouse or trackpad.

```css
[data-tip]:focus-visible::after {
    opacity: 1;
    filter: none;
    translate: -50% 0;
    transition:
        opacity 150ms var(--ease-out-quint) 350ms,
        translate 150ms var(--ease-out-quint) 350ms,
        filter 150ms var(--ease-out-quint) 350ms;
}

[data-tip][data-tip-align]:focus-visible::after {
    translate: 0 0;
}

@media (hover: hover) and (pointer: fine) {
    [data-tip]:hover::after {
        opacity: 1;
        filter: none;
        translate: -50% 0;
        transition:
            opacity 150ms var(--ease-out-quint) 350ms,
            translate 150ms var(--ease-out-quint) 350ms,
            filter 150ms var(--ease-out-quint) 350ms;
    }

    [data-tip][data-tip-align]:hover::after {
        translate: 0 0;
    }
}
```

The warm rule from plan 003 keeps its `:is(:hover, :focus-visible)` selector; on touch it only sets `transition: none` on a hidden tooltip, which is harmless. Place the media block before the warm rule so the warm rule still wins on source order.

## Repo conventions to follow

- Keep everything inside the existing `@layer components` block.
- Do not add `prefers-reduced-motion` handling: the site owner decided against it.

## Steps

1. Replace the two `:is(:hover, :focus-visible)` shown rules with the `:focus-visible` versions from Target.
2. Add the `@media (hover: hover) and (pointer: fine)` block from Target directly after them and before the `:root[data-tip-warm]` rule.

## Boundaries

- Do NOT change values, positions or `tip-warmth.tsx`.
- If the code differs from the excerpts, STOP and report.

## Verification

- **Mechanical**: the production build passes.
- **Feel check**:
    - Desktop: hover and Tab both still show tooltips with the same timing.
    - DevTools device toolbar with a touch device (reload after switching): tapping an icon button runs its action and no tooltip stays on screen.
- **Done when**: tooltips never stick after a tap and desktop behaviour is unchanged.
