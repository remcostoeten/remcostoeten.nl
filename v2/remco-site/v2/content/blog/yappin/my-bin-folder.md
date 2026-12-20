---
title: '89 commands in my bin folder, and five of them do the work'
publishedAt: '2026-12-19'
updatedAt: '2026-12-19'
summary: 'My dotfiles have a bin folder with 89 commands. I counted how often I ran each one since May. Five of them account for 72 percent of the calls, and 46 ran once or never.'
tags: ['Personal', 'CLI', 'Linux', 'Dotfiles']
topic: 'Personal'
author: 'Remco Stoeten'
slug: 'my-bin-folder'
draft: true
---

{/* COMPONENT: usage chart. 89 thin bars side by side, sorted by calls, top five in the accent colour, name and count on hover. */}

My dotfiles have a `bin` folder that is on my `PATH`. Everything I write for the terminal ends up there: wrappers, launchers, small TUIs, one-off fixes that never left. It holds 89 commands now.

I wrote in [Maybe personal software is so back](/blog/personal-software-is-so-back) that most of my tools are tiny. I wanted to know which of them I actually use, so I counted. My fish history goes back to 17 May. Since then I typed one of these 89 commands 2,270 times.

| Calls since 17 May | Commands |
| ------------------ | -------- |
| 100 or more        | 5        |
| 10 to 99           | 18       |
| 2 to 9             | 20       |
| Once               | 28       |
| Never              | 18       |

The top five account for 72 percent of all calls. Almost half the folder ran once or never.

One caveat: the history only counts what I type. Agents call `brave-input` all day, `fastfetch-startup` runs when a shell opens, and a few others hang off keybinds. "Never" here means never by hand.

{/* COMPONENT: prompt as table of contents. A fake `~/bin $` line: type a command name, Tab completes, Enter jumps to its card. */}

## The five that do the work

{/* COMPONENT: one man-page card per command below. Name, one line, language, lines of code, calls since May. Clicking plays a typed demo of the command and its real output. */}

### todo, 606 calls

Two lines of Bash that run `todo-v2`, my task daemon. The real work lives in a Rust workspace with a SQLite database, a tray icon and alarms. The wrapper exists so the command stays `todo` no matter which version is behind it. It's the most used thing on my machine.

### cat, 309 calls

Fourteen lines. It runs `bat --plain --paging=never`, so I get syntax highlighting without line numbers, borders or a pager, and it falls back to the real `cat` when `bat` isn't installed. I never type `bat`. I type `cat`, like I have for years, and get the better output.

### copy, 291 calls

682 lines of Bash that put things on the clipboard: a file's contents, a folder listing, the git remote of the current repo.

### reg, 284 calls

`rg` with my defaults: search hidden files, smart case, and skip `.git`, `node_modules`, `.next`, `dist`, `target` and a dozen other build folders. It also skips the inside of inline `<svg>` elements, so searching a React codebase doesn't return screens of path data.

### commit, 162 calls

A small Go binary. `commit fix login bug` commits everything with that message, no quotes needed. Files after the message limit the commit to those files, `--exclude` leaves files out, and `--push` pushes after.

## Every week

- **tree** (75): not the usual `tree`. It's 2,018 lines of Python with curses: plain output by default, an interactive tree with `--ui`, and a type-to-search mode with timed folder shortcuts.
- **current-time** (65) and **alarm** (50): a world clock that shows the time here and in a list of cities around the world. `current-time 2h` tells me what time it will be in two hours. Alarms come back after a reboot.
- **ports** (61): lists the dev servers that are running and kills the ones I pick. It's 1,934 lines of TypeScript now.
- **ping** (49): with no arguments it checks the connection step by step: whether the router answers, whether `1.1.1.1` answers, whether DNS resolves, and the latency of each. With a host it's still `ping`.
- **kill** (26): `kill nginx` searches for processes by name and lets me pick which ones to end. A plain PID still goes straight to the real `kill`.
- **dock** (22): short names for the Docker commands I use, like `dock ps` and `dock images`.

## Forgot it existed

Twenty commands ran between two and nine times, and twenty-eight ran exactly once. Some of them are big. `rig`, which runs any JavaScript project the way its folder says it should, ran once by hand. So did `secrets`, `dotfiles-studio`, `gc`, `emoji` and `launcher`.

{/* COMPONENT: compact grid of every command with one or two calls. */}

## Never ran it

Eighteen commands have zero calls since May. `todo-old` is the version `todo` replaced. `gnome-aesthetic` and `gnome-rice-mathisdev7` set up a GNOME desktop I don't use anymore. `ascii-gen`, `gif-converter`, `img-convert`, `l-sizes`, `minimal-shell`, `postgres`, `remove-comments`, `unused` and `generate-turso-db` each did one job once.

{/* COMPONENT: list of the zero-call commands, one dry line each. */}

## What the numbers say

The commands I keep using wrap something I already type. `cat`, `rg`, `git commit`, `tree`, `ping` and `kill` were in my fingers long before this folder existed. A wrapper that keeps the name, or makes it shorter, gets used without me deciding to. A new command with a new name has to be remembered first, and most of them aren't.

So the better question before writing the next script is which command it replaces.
