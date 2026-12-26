---
title: 'Kuizer, a disk cleaner that checks twice'
publishedAt: '2026-12-22'
updatedAt: '2026-12-22'
summary: 'Kuizer finds node_modules, build folders, caches and old toolchains on Linux and macOS, and deletes only what I select. Right before it deletes something, it checks that the folder is still the one it found.'
tags: ['Rust', 'GPUI', 'Ratatui', 'Open Source']
topic: 'Engineering'
author: 'Remco Stoeten'
slug: 'kuizer-a-disk-cleaner-that-checks-twice'
draft: true
---

Kuizer is my disk cleaner for Linux and macOS. It finds `node_modules`, Rust `target` folders, caches, old toolchains and Docker leftovers, sorts them by size and deletes what I select. Written in Rust, with a desktop app, a terminal UI and a CLI on the same core.

The name was used for something else first. In January Kuizer was a TypeScript tool for finding dead code. In October I started a Rust cleaner called sweep, and a day later it moved into the Kuizer repo and took the name. The old version is on a branch.

## Rules

Not every folder called `target` is a Rust build folder. So every rule checks three things: the folder name, a file next to it and something inside it. A `target` folder only counts next to a `Cargo.toml`, and only if it holds a file Cargo writes.

Some results are marked for review instead of safe. `node_modules` next to a `package.json` is safe. A `dist` folder probably is, but you look first.

## Where it doesn't go

Browser profiles have cache folders too, right next to your cookies and saved logins. Kuizer stays out of Chrome, Brave, Firefox and Electron app profiles, and skips `~/.ssh`, `~/.gnupg` and the keyrings. It recognises a profile by its files, so one in an odd place gets skipped too. You can add your own protected paths, but not remove the built-in ones.

## Before it deletes

Between a scan and a delete the disk can change. You run `npm install`, switch branches, or a folder gets swapped for a symlink to something you care about. So the scan remembers the identity of every folder, and right before deleting Kuizer checks it's still the same one. If not, it refuses and asks for a new scan.

It also refuses system folders, your home folder, anything outside the scan and the folder you're running it from. On Linux it checks once more when it opens the folder, and it never follows a symlink on the way down. A `node_modules` installed with `sudo` gives you an error up front that it belongs to root, instead of a delete that fails halfway.

## The trash

Deleting is permanent by default. The first release moved things to the trash, 0.1.3 removed that, and 0.2.0 brought it back as a setting. With the trash on, `kuizer restore` puts a run back, but it won't overwrite anything that has shown up at the old path since. Restore only works on Linux for now, same as that last check before removal.

The macOS app isn't signed, so Gatekeeper blocks the first launch. And it drifted. It started as a cleaner for developers, but since 0.3.0 it opens as a general cleaner, with the developer stuff behind a switch.

It's on [GitHub](https://github.com/remcostoeten/kuizer) and [kuizer.app](https://kuizer.app).
