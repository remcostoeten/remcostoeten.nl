# Problem: preventing duplicate likes and spam on anonymous favorites

## Context

remcostoeten.nl is a personal portfolio site. It is a Next.js App Router app built with vinext and deployed as a Cloudflare Worker. Its showcase pages ("walls") show grids of small blocks: about 40 empty-state illustrations, and a set of animated icons. Each block has a heart button.

When a visitor likes a block, a small toast opens where they can leave an optional note of up to 500 characters about why they liked it.

Today, favorites and notes live only in the visitor's localStorage. Nothing reaches the server. All of the storage sits behind one React hook, `useWallFavorites(scope)`, which returns `{ ids, notes, toggle(id), note(id, message) }`. The UI only depends on that shape.

## What is coming

- A database and authentication are planned. Auth is mainly for comments.
- Likes must keep working for anonymous visitors, without logging in.
- Each block shows a public like count that totals all visitors.
- Notes should reach the site owner, unlike now.

## The problem

How do we stop duplicate likes and spam without blocking real people?

Requirements:

1. **One like per person per block.** Clicking like, unlike, like again must not inflate the count.
2. **Toggling is allowed, within reason.** Like > unlike > like > unlike > like is fine. Endless toggling should hit a limit at some point.
3. **No collateral damage from shared networks.** One IP address can be a whole university campus, an office, or a mobile carrier's CGNAT with thousands of users. Students on the same network should each be able to like.
4. **The same person on another browser or device should ideally count once.** For example, someone who liked in Chrome on a laptop and then visits on their phone. It is an open question how far this is possible without login.
5. **Spam in notes, and later comments, must be contained.**

## An idea from the owner, to evaluate rather than adopt

Build an "origin" signal from the IP address plus OS, coarse geolocation, ISP and possibly more. Then block repeat likes for longer the more confident the match is:

| Match                                                                    | Block         |
| ------------------------------------------------------------------------ | ------------- |
| IP only                                                                  | 1 hour        |
| IP + origin                                                              | about 2 hours |
| IP + origin + ISP + OS and more, enough to be sure it is the same person | 24 hours      |

## Constraints

- The site owner is in the Netherlands, so EU law applies: GDPR and the ePrivacy rules on cookies and device fingerprinting. A cookie banner just for likes is undesirable.
- Runtime: Cloudflare Workers. Cloudflare features are available, such as request geo and ASN, Turnstile, rate limiting rules, D1, KV and Durable Objects. The database choice is still open.
- It is a portfolio. Stakes are low, so the solution should be proportionate and simple to maintain.
- The like button must feel instant. Use optimistic UI, never a visible captcha on a like.

## What I want from you

1. Assess the owner's tiered fingerprint idea: what works, what breaks, and the legal implications.
2. Propose an approach for each of these:
    - deduplication
    - toggle rate limiting
    - abuse via incognito windows or cleared cookies
    - cross-device identity
    - spam in notes and comments
3. Give a data model sketch: tables, unique constraints and what gets stored per like.
4. Say which Cloudflare features you would use, and why.
5. Give an honest verdict on what cannot be solved without login.
