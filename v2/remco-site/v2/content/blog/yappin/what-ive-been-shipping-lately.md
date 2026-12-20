---
title: "What I've been shipping lately"
publishedAt: '2026-10-16'
updatedAt: '2026-12-18'
summary: 'Four small things I shipped instead of waiting until they felt finished: my own analytics, a shortcut hook, an OAuth app generator and a disk cleaner.'
tags: ['Personal', 'Build Log', 'Shipping']
topic: 'Personal'
author: 'Remco Stoeten'
slug: 'what-ive-been-shipping-lately'
draft: false
---

Lately I've been shipping smaller things more often instead of waiting until a project feels "finished". This is a snapshot of what went out, written while it's still fresh.

## Spoar

There was no real reason for this, besides me wanting to roll my own analytics and learn more back-end. Spoar sends pageviews, events, errors and page speed to my own Postgres database. It sets no cookies and never stores raw IP addresses.

One SDK covers the browser and the server:

```ts title="lib/analytics.ts"
import { createAnalytics } from '@spoar/sdk'
import { errors, speedInsights } from '@spoar/sdk/plugins'

import type { Events } from './events'

export const analytics = createAnalytics<Events>({
    project: 'my-site',
    key: 'pk_live_...',
    endpoint: '/_ra',
    plugins: [speedInsights(), errors()]
})

analytics.track('signup', { plan: 'pro' })
```

The `/_ra` endpoint is a same-origin proxy, so ad blockers don't block the events.

[Package](/packages/analytics) · [GitHub](https://github.com/remcostoeten/analytics)

## use-shortcut

Existing shortcut libraries felt clunky to me. I wanted shortcuts that read like a sentence and autocomplete every key and modifier.

```tsx title="components/command-menu.tsx"
import { useShortcutBinding } from '@remcostoeten/use-shortcut/react'

export function CommandMenu() {
    useShortcutBinding('mod+k', openPalette, {
        description: 'Open command palette'
    })

    useShortcutBinding('escape', closePalette)
}
```

It also does sequences like `g then d`, scopes that only fire while a part of the app is active, and a map of shortcuts from one config object.

[Package](/packages/use-shortcut) · [GitHub](https://github.com/remcostoeten/use-shortcut)

## OAuth App Automator

I hate creating OAuth applications every time I use a social login provider, so I automated it. You authenticate once, and from then on you create, bulk delete and test GitHub and Google OAuth apps from the terminal. The client ID and secret go to your clipboard or straight into your `.env`.

[GitHub](https://github.com/remcostoeten/oauth-app-automator)

## Kuizer

Kuizer is a disk cleaner for developers. It finds `node_modules`, `target` folders, tool caches, old toolchains and Docker leftovers on Linux and macOS, lists them by size, and removes only what you select. It checks every item again right before it deletes it.

[Website](https://kuizer.app) · [GitHub](https://github.com/remcostoeten/kuizer)
