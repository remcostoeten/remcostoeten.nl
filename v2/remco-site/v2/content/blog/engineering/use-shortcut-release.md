---
title: 'I shipped the perfect keyboard shortcut hook'
publishedAt: '2024-12-24'
updatedAt: '2026-12-18'
summary: 'Keyboard shortcuts should read like intent, not config. I built @remcostoeten/use-shortcut to make that happen with a fluent, type-safe API.'
tags: ['Engineering', 'Open Source', 'React', 'DX']
author: 'Remco Stoeten'
slug: 'use-shortcut-release'
draft: false
---

I am a keyboard centered user, and in pretty much every project I build I rely on shortcuts to move faster.

Writing shortcut logic is not hard. Writing shortcut logic that stays readable after a few months is the hard part.

A lot of libs pushed me toward string parsing or config objects. I wanted syntax that reads like intent.

So I built [`@remcostoeten/use-shortcut`](https://www.npmjs.com/package/@remcostoeten/use-shortcut).

## One shortcut

```bash
npm install @remcostoeten/use-shortcut
```

```tsx title="components/command-menu.tsx"
import { useShortcutBinding } from '@remcostoeten/use-shortcut/react'

export function CommandMenu() {
    useShortcutBinding('mod+k', openPalette, {
        description: 'Open command palette'
    })

    useShortcutBinding('escape', closePalette)
}
```

`Command` on Mac vs `Control` on Windows and Linux is always a pain, so `mod` picks the right one. The hook unbinds the shortcut when the component unmounts.

## The part I actually wanted

For anything beyond one key combo, `useShortcut()` returns a builder, and the chain reads like the shortcut itself:

```tsx title="components/editor.tsx"
const $ = useShortcut({ activeScopes: 'navigation' })

useEffect(() => {
    const save = $.in('editor').mod.key('s').on(saveFile)
    $.setScopes('editor')

    return () => save.unbind()
}, [$, saveFile])
```

That save shortcut only fires while the `editor` scope is active. Sequences work the same way, as a string:

```tsx
useShortcutBinding('g then d', goToDashboard, { sequenceTimeout: 1000 })
```

Every registration returns a handle you can unbind, disable or trigger.

## Docs

The [package page](/packages/use-shortcut) has the full API with examples, and the source is on [GitHub](https://github.com/remcostoeten/use-shortcut).
