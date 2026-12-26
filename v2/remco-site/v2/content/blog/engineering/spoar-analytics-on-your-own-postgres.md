---
title: 'Spoar, analytics on my own Postgres'
publishedAt: '2026-12-22'
updatedAt: '2026-12-22'
summary: 'Spoar is the analytics on my sites. It writes to a Postgres database I own, sets no cookies and keeps no IP addresses. This year I rebuilt it next to the first version.'
tags: ['Spoar', 'Analytics', 'Privacy', 'TypeScript', 'Postgres']
topic: 'Engineering'
author: 'Remco Stoeten'
slug: 'spoar-analytics-on-your-own-postgres'
draft: true
word:
    word: 'spoar'
    kind: 'noun'
    language: 'Frisian'
    meaning: 'a track or trace left behind'
---

Spoar is the analytics on my sites. Pageviews, events, errors and page speed, written to a Postgres database I own. No cookies, no stored IP addresses, and I can query the data myself.

The first commit is from February, but most of the code is from October, when I rebuilt it.

## Version one

It worked, but by September I had a long list of problems. It sent one request per event. If the server refused one, the browser still reported success, so I never saw failures. Bot detection only looked at the user agent, and I made that worse myself. In April privacy browsers got flagged as bots, so I let anything claiming to be Firefox or Brave through. Which meant any bot could get in by pretending to be Firefox.

## Version two, next to it

End of September I wrote a plan for a second version and built most of the base in a day. The old version moved into its own folder and stayed frozen, so my sites kept working during the rebuild. Events now go out in batches, and each one gets an id in the browser, so a retry can't count anything twice.

## Same domain

Ad blockers block known tracker domains and paths with `analytics` or `track` in them. My first version sent everything to a separate subdomain, which looks like a third party on every site except my own.

Now the browser sends events to `/_ra` on the site itself, and a small handler passes them on to the API. The SDK ships that handler, so adding it to a site is a few lines.

The downside is that every event now comes from the server running the handler, not from the visitor. The handler forwards the visitor's IP and browser, and the API only trusts those when the request is signed with the site's secret key. Otherwise anyone could send any IP they liked.

## IPs and bots

I still use the IP for a country and one bot check, but I don't keep it. Spoar hashes it with a salt that changes daily, so two visits on the same day match and the next day they don't. The API won't start with a weak secret, because there are few enough IPv4 addresses to just try them all.

Bots aren't blocked, they get a score. A crawler user agent, a datacenter network, an automated browser, no input before the event: each adds points, and the dashboard filters when you read it. I picked the weights myself and haven't tuned them on real traffic yet.

Brave caused trouble again in October. It sends Global Privacy Control by default, Spoar respected that by dropping the event, and so Brave visitors didn't exist at all. That's an option now.

The old `ra` names stay until a major version, because renaming them breaks existing installs. The README still says the new dashboard isn't built, which it is. And it's made for me. You can run your own copy, but there's no sign-up.

The code is on [GitHub](https://github.com/remcostoeten/analytics), the docs at [analytics.remcostoeten.nl](https://analytics.remcostoeten.nl).
