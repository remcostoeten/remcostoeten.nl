---
title: 'A year and 1700 commits on one notes app'
publishedAt: '2026-12-19'
updatedAt: '2026-12-19'
summary: 'Skriuw started as a Next.js notes app with a database behind it. Eight months in I froze it and rebuilt it as a local-first Rust core with SQLite on your own machine. This is what that rebuild bought, what it cost, and what is still not good.'
tags: ['Skriuw', 'Local-first', 'Rust', 'Build Log']
topic: 'Personal'
author: 'Remco Stoeten'
slug: 'skriuw-a-year-and-1700-commits'
draft: true
---

Skriuw is Frisian for "to write". It's a notes app, and it's the longest thing I've ever worked on. The first real commit is from 23 November 2025, and the repository now has about 1700 commits. Roughly 970 of them belong to a version I've since frozen. The other 730 are the rebuild.

## The first version

Skriuw v1 was a web app first. A Next.js app with a Prisma schema and a database behind it, and around it everything a notes app is supposed to have: an Expo app for phones, a Tauri shell that wrapped the web app for desktop, a Cloudflare worker for live collaboration, a browser extension and a documentation site.

It worked, and it shipped up to version 0.25.0. But it was a web product with a desktop wrapper around it, and the desktop app could only be as fast as the web app inside it.

By July 2026 a lot of my commits were performance work. I moved to a Next.js canary for the React Compiler, turned on Cache Components, decoupled the layout shell from the note content and cut the desktop startup JavaScript by about 31%. Every fix made it a bit faster. None of them made it feel like a local app, because it wasn't one.

## Starting over

On 20 July 2026 I released the last v1 desktop build and started a new repository, `skriuw-standalone`, from zero. The first decision record in it is three sentences long. Desktop ships first. Local state is complete and authoritative. Any server only replicates, and never sits on the path of a read.

July ended with 540 commits, more than any other month in the project. Five days after the first commit I imported the rebuild back into the Skriuw repository with `git filter-repo`, so every commit kept its history. In August the rebuild moved to the root, and v1 went into a `v1-final` folder with a README that says it's frozen.

The shape is simple to say and took months to get right. A Rust core owns a SQLite database on your machine. The interface is React, and it keeps a full copy of the workspace in memory. When you type, the interface updates its copy and paints the next frame. Then it sends a small, versioned operation to a queue in the Rust core, which writes it to SQLite and updates the search index in one transaction. Nothing you do on screen waits for the disk.

Storage sits behind one interface with an adapter per platform. On desktop it's native SQLite, with a Git history of every save written in the background. In the browser it's SQLite compiled to WebAssembly, owned by a worker and stored in the browser's private file system. On mobile it's the same Rust crates behind an Expo module. Tests get an in-memory version.

I also wrote down what "instant" means. The performance contract says a click or a key press is drawn in the next frame, with no spinner or half-loaded view in between, and most budgets aim for half a frame. A change that misses a budget doesn't merge without a written reason.

## What local-first cost

Local-first sounds like less work, because there's no server. It's more work, because everything a server used to do for me now has to be right on the device.

Sync is the clearest example. In v1 the database was the truth, and every client asked it. In v2 every device is the truth for itself, so sync had to become a log of operations with revisions, tombstones and conflict handling. It runs through a Cloudflare Worker and a Durable Object that keep an ordered log per workspace. It stays off until you sign in.

The first version of that sync stored plain text. Note titles, bodies, tags and task text sat readable in the Durable Object, which is a strange thing for an app that tells you your notes never leave your machine. In September I made sync end-to-end encrypted. Notes and media are sealed on your devices with a key derived from a recovery code the server never sees. The server now orders and stores bytes it can't read.

The same goes for safety. With no server backing anything up, backups had to become a feature: scheduled, rotated, and verified before they count. Restoring swaps the live database only after the new one checks out. There are importers for Obsidian, Notion, Bear, Apple Notes and more, because a local app with no way in is a local app nobody tries.

And the decisions pile up. The repository has more than 60 decision records now, several with colliding numbers, which says something about how fast they were written.

## What it is now

Skriuw v2 is a notes app that runs offline on macOS, Windows and Linux and needs no account. It has a rich-text editor that saves Markdown, tags, people and note links that update when you rename, a journal, tasks that live as checklist lines in your notes, database views with boards, diagrams and drawings, locked notes, and nine themes. The same build runs in a browser at skriuw.com/app, without some of the desktop features.

AI is off until you turn it on. When you do, it runs against a local Ollama model, or a provider with your own key after a consent screen that shows what gets sent. Dictation works the same way: type `/dictate` in a note, and it transcribes on your machine with a Parakeet or Whisper model you download once.

It installs through APT, dnf, Homebrew, Scoop, winget, the AUR and Flatpak. The latest release is 0.56.11.

## What still isn't good

When I counted in November, the code was about 115,000 lines of TypeScript in the app and 61,000 lines of Rust in the core. That's a lot of notes app for the number of people using it.

The performance contract also has two budgets that fail on every workspace size, even a note of 50 blocks: going back to a note whose editor state was dropped, and the longest main thread task during navigation. The startup bundle grew from 13 to 24 files, and I haven't found out why.

{/* TODO: verify the two failing budgets and the startup bundle are still open as of December 2026 */}

The mobile app has never been in a store, and I haven't run it on an iPhone. The macOS build isn't signed. The project has a handful of GitHub stars and no revenue, and the marketing site was down for a while because its hosting was disabled.

{/* TODO: verify the current state of mobile, macOS signing, stars and skriuw.com hosting */}

None of that is a reason to stop. It's a list, and it's shorter than v1's would have been.

## Agents write in it now

The newest part is the one I use most from the terminal. Since November the desktop app can run a local MCP server, so Claude Code and other agents can read and write my workspace.

It's off by default. When it's on, it listens on `127.0.0.1` and only answers requests with a random 32-byte token and a loopback host, which also stops a web page from reaching it. The token never syncs.

The interesting part is who answers. The rules that turn intent into changes live in the interface, not in Rust: the Markdown parser, the title that follows a note's first line, checklist lines that become tasks, database views. If an agent wrote to SQLite directly, it would skip all of that, and the open window wouldn't see the change. So the Rust side hands every request to the main window, which runs it with the same helpers the interface uses. An agent's edit lands like mine does, and it shows up on screen while I watch.

An agent can now list and search my notes, write Markdown, track tasks, move cards across a database board, and add or change Excalidraw drawings inside a note. While I wrote this post, an agent read Skriuw's own decision records to check my facts.

{/* TODO: confirm the last sentence matches how this post was actually researched before publishing */}
