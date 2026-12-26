---
title: 'Skriuw, a notes app I rebuilt from zero'
publishedAt: '2026-12-19'
updatedAt: '2026-12-23'
summary: "A notes app I built for myself, with way too many features I don't use. Eight months in I threw out the back-end and rewrote it in Rust, because the editor was slow."
tags: ['Skriuw', 'Local-first', 'Rust', 'Build Log']
topic: 'Personal'
author: 'Remco Stoeten'
slug: 'skriuw-a-year-and-1700-commits'
draft: true
word:
    word: 'skriuw'
    kind: 'verb'
    language: 'Frisian'
    meaning: 'to write'
---

In an attempt to have more structure I use notes. Rarely. But every solution I tried was either ugly or slow. I get motivated by design. Seeing something that's somewhat pretty makes me want to work on it, and that's what I've been doing for over a year on Skriuw. I think it's nearly out of beta. Not that I really care about that, since I built it for myself. I just happen to offer a cloud version and open sourced it.

So I built a notes app for myself, with way too many features I don't use but others might. Not that I have users, or want the responsibility of storing other people's notes. That's why you can host it yourself, and why your notes live on your own machine in the first place.

## The first version

I started out with Next.js, API routes and server functions, Tauri for the desktop and libSQL for the data. Eight months in, at version [0.25.0](https://github.com/remcostoeten/skriuw/releases/tag/v0.25.0), I restarted from zero, because the note editor was extremely slow. Skill issues probably, but who cares. Rewrite in Rust inbound.

## The rewrite

The UI was settled, but it had to feel way more responsive. I started with a pile of tests between Markdown editors and landed on [ProseMirror](https://prosemirror.net), used directly. Lexical was the other finalist, and it lost because it [used more DOM, more memory and more time](https://github.com/remcostoeten/skriuw/blob/daddy/docs/adr/0020-ui-architecture.md) for the same result. Before writing much else, I wrote down what fast means in a [performance contract](https://github.com/remcostoeten/skriuw/blob/daddy/docs/performance-contract.md), with budgets and tests that still run to this day. A key press shows up in the next frame, and a change that misses a budget doesn't merge without a written reason.

The UI is still React with Tailwind, now on Vite. The back-end went from TypeScript to Rust. I was already using Tauri as the desktop bridge, and I wanted the same engine on the web, so I settled on WebAssembly. Which is really, really fast. Yes, you can get this in a traditional stack too. But having two back-ends because Rust doesn't run in the browser sucks, so I compiled the Rust core to WebAssembly and now there's one. The desktop app and [skriuw.com/app](https://skriuw.com/app) run the same core.

That core owns a SQLite database. On desktop it's a file on your disk. In the browser it lives in a worker, in the private storage the browser gives each site. The interface keeps the workspace in memory and paints first, then hands the change to the core, which writes it to SQLite. Nothing you type waits for the disk.

## Things I didn't plan on

Dropping the server turned out to be more work, not less. Everything the server did for me now has to be right on the device.

Sync was the big one. Every device is its own source of truth now, so sync became a log of changes plus conflicts to sort out. It stays off until you sign in. The first version stored notes in plain text on the server, which is a bit weird for an app that says your notes stay yours. So in September I made it end-to-end encrypted, with a key from a recovery code the server never sees.

Backups too. No server holds a copy, so they run on a schedule and get checked before they count. It also imports from Obsidian, Notion, Bear, Apple Notes and a few more.

The newest bit is the one I use most. The desktop app can run an MCP server, so Claude Code can read and write my notes. Off by default, and it only listens on my own machine. Its edits go through the open window like mine do, so I see them come in.

## Where it's at

Two of my own speed budgets still fail, the mobile app has never been in a store and the macOS build isn't signed.

{/* TODO: verify the failing budgets, mobile and macOS signing are still open before publishing */}

Code's on [GitHub](https://github.com/remcostoeten/skriuw).
