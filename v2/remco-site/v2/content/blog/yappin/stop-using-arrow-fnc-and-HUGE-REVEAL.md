---
title: 'JavaScript biggest secret'
publishedAt: '2026-10-31'
updatedAt: '2026-06-30'
summary: 'Only ELITE engineers know this secret.'
tags: ['Engineering', 'Personal']
author: 'Remco Stoeten'
slug: 'stop-using-arrow-functions'
draft: false
---

For anyone <small><i>or your ai ;)</i></small> writing arrow functions like this:

```typescript
export const SomeView = () => {
 return ()
}
```

Please stop.

Watch this:

```typescript
export const SomeView = () => {
	return () => {}
}

export function SomeView() {
	return () => {}
}
```

You see which has fewer characters!? Crazy right?

On top of that hoisting rocks. Please stop returning your arrow functions.
