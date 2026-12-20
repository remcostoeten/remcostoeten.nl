# 007: Give the Island like toast one clean entrance and one clean exit

- **Status**: DONE
- **Commit**: 9f4d4d0 (the prototype folder is untracked, so excerpts below are the source of truth)
- **Severity**: HIGH
- **Category**: Interruptibility, Physicality & origin
- **Estimated scope**: 2 files, about 40 lines

## Problem

The Island toast (`src/app/prototypes/heart-feedback/island.tsx`) appears after a like, morphs from a 40px bar into a note card, and leaves after sending, Escape, Close or a 6s timeout. Three things make its in and out feel wrong.

1. **The exit collapses and fades at the same time.** `close()` in `src/app/prototypes/heart-feedback/shared.tsx:246` sets `open` and `writing` to false in one go. The card shrinks its width and height (350ms) while the shell fades and scales out (200ms), and the note body fades on its own (100ms). Three motions run at once on the way out.

    ```ts
    // shared.tsx:246, current
    function close() {
        setOpen(false)
        setWriting(false)
        setTouched(false)
    }
    ```

2. **A second like while the card is open makes it bounce.** The `last` effect (`shared.tsx:230-239`) always runs `setWriting(false)` and then sets it back to true 260ms later. When the card is already open, it collapses to the bar and grows again for a mere content swap.

    ```ts
    // shared.tsx:230, current
    useEffect(() => {
        if (!last || touched || (writing && !autoWrite)) return
        setItem(last)
        setOpen(true)
        setTouched(false)
        if (!autoWrite) return
        setWriting(false)
        const timer = window.setTimeout(() => setWriting(true), 260)
        return () => window.clearTimeout(timer)
    }, [last])
    ```

3. **The shell scales from its centre and exits as large as it enters.** `toastShell` (`shared.tsx:260`) has no transform origin (so the default is centre) and uses the same 16px drop and 0.95 scale for both directions. The toast sits at the bottom of the screen, so it should grow out of the bottom edge. The exit should be smaller and faster than the entrance.

    ```ts
    // shared.tsx:260, current
    export function toastShell(shown: boolean) {
        return cn(
            'fixed bottom-20 left-1/2 z-40 -translate-x-1/2 transition-[translate,scale,opacity,filter,visibility]',
            easeOut,
            shown
                ? 'translate-y-0 scale-100 opacity-100 blur-none duration-400'
                : 'pointer-events-none invisible translate-y-4 scale-95 opacity-0 blur-[2px] duration-200'
        )
    }
    ```

## Target

- **Entrance:** the shell rises from `translate-y-3`, with scale `0.96`, opacity 0 and `blur(2px)`, to its rest position. Origin `bottom`, 400ms `cubic-bezier(0.23, 1, 0.32, 1)`. Then, 260ms after the like, the bar morphs into the card (this part is unchanged: width and height, 500ms `var(--pk-ease-drawer)` = `cubic-bezier(0.32, 0.72, 0, 1)`).
- **Exit:** the shape stays frozen, so whatever is on screen (bar or card) leaves as one piece. It moves `translate-y-2`, to scale `0.98`, opacity 0 and `blur(2px)`, in 180ms `cubic-bezier(0.23, 1, 0.32, 1)`. `writing` is only reset 200ms after the exit started, when the toast is already invisible.
- **Swap:** a like while the card is open keeps the card open. Only the content changes: the name already rolls in through `RollingName`, the count through its keyed span, and the note form gets a short crossfade of 200ms opacity plus `blur(2px)` to 0, using the same ease.
- **Interrupt:** a like during the exit reverses it. Transitions retarget from their current values, so this works as long as no keyframes are added.

```ts
// target, shared.tsx
export function toastShell(shown: boolean) {
    return cn(
        'fixed bottom-20 left-1/2 z-40 origin-bottom -translate-x-1/2 transition-[translate,scale,opacity,filter,visibility]',
        easeOut,
        shown
            ? 'translate-y-0 scale-100 opacity-100 blur-none duration-400'
            : 'pointer-events-none invisible translate-y-2 scale-[0.98] opacity-0 blur-[2px] duration-180'
    )
}
```

## Repo conventions to follow

- Tailwind v4 only. Use the `starting:` variant for enter states, as in `RollingName` in `shared.tsx`.
- The strong ease-out is the exported constant `easeOut` (`ease-[cubic-bezier(0.23,1,0.32,1)]`) in `shared.tsx`. The drawer curve is `ease-(--pk-ease-drawer)`.
- No comments in code. Format with `./node_modules/.bin/oxfmt`, lint with `./node_modules/.bin/oxlint src/app/prototypes/`.
- No reduced-motion handling. That is a deliberate decision in this project; do not add it.

## Steps

1. In `shared.tsx`, replace `toastShell` with the target above.
2. In `useToast` (`shared.tsx`), change `close()` so it only sets `open` and `touched`:

    ```ts
    function close() {
        setOpen(false)
        setTouched(false)
    }
    ```

    Then add an effect after the auto-hide effect that resets `writing` once the toast has left:

    ```ts
    useEffect(() => {
        if (shown) return
        const timer = window.setTimeout(() => setWriting(false), 200)
        return () => window.clearTimeout(timer)
    }, [shown])
    ```

3. In the `last` effect, skip the collapse when the card is already open:

    ```ts
    useEffect(() => {
        if (!last || touched || (writing && !autoWrite)) return
        setItem(last)
        setOpen(true)
        setTouched(false)
        if (!autoWrite || (shown && writing)) return
        setWriting(false)
        const timer = window.setTimeout(() => setWriting(true), 260)
        return () => window.clearTimeout(timer)
    }, [last])
    ```

4. In `island.tsx`, wrap the `<NoteForm … />` element in a keyed div that crossfades on swap:

    ```tsx
    <div
      className="transition-[opacity,filter] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:opacity-0 starting:blur-[2px]"
      key={item.key}
    >
      <NoteForm focus={writing} label={…} onSent={toast.close} placeholder={…} />
    </div>
    ```

    Move the `key={item.key}` from `NoteForm` to this div. Keep everything else on `NoteForm` the same.

## Boundaries

- Only edit `src/app/prototypes/heart-feedback/shared.tsx` and `src/app/prototypes/heart-feedback/island.tsx`.
- Do not touch `bar.tsx`, `quick.tsx` or `stack.tsx`. They share `toastShell` and `useToast`, and these changes are safe for them, but do not edit their files.
- Do not change the morph (width and height transition) or its timings.
- No new dependencies and no keyframes.
- If the code does not match the excerpts, stop and report.

## Verification

- **Mechanical**: from `~/dev/remcostoeten.nl/v2/remco-site/v2`, `./node_modules/.bin/oxlint src/app/prototypes/` and `./node_modules/.bin/tsc --noEmit -p . | grep heart-feedback` print nothing. `curl -s -o /dev/null -w "%{http_code}" "http://localhost:3123/prototypes/heart-feedback?v=2"` prints 200.
- **Feel check** at http://localhost:3123/prototypes/heart-feedback?v=2, with DevTools Animations set to 10%:
    - A like: the bar rises out of the bottom edge, not out of its centre, then grows into the card.
    - Escape on the open card: the card leaves as a card. It does not shrink to the bar while it fades.
    - Liking a second tile while the card is open: the card stays the same size. Only the name, the count and the field change.
    - Liking again during an exit: the toast turns around and comes back without a jump.
- **Done when**: all four feel checks hold and the mechanical checks pass.
