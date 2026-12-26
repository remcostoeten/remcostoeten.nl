---
title: 'Kiekje, screenshots from a frozen frame'
publishedAt: '2026-12-22'
updatedAt: '2026-12-22'
summary: 'Kiekje is my screenshot app for Linux. It freezes the screen when I press the key, so I select from a still frame. It is the third version, and still an alpha.'
tags: ['Rust', 'GTK', 'Wayland', 'Linux', 'Open Source']
topic: 'Engineering'
author: 'Remco Stoeten'
slug: 'kiekje-screenshots-from-a-frozen-frame'
draft: true
word:
    word: 'kiek·je'
    say: 'ˈkik.jə'
    kind: 'noun'
    language: 'Dutch'
    meaning: 'a quick snapshot'
---

Kiekje is my screenshot app for Linux. Kiekje is Dutch for a quick snapshot. Press Print, the screen freezes, drag a box, and the crop is on my clipboard and in a gallery. It also does annotations, copying text out of a capture and screen recording.

This is the third version. The first was Rust and GTK, the second Wails. Both called `grim`, `slurp` or `spectacle` to do the actual capture, and every one of those calls added delay. The Wails version had the nicer editor, but the overlay was a webview, and getting a full screen frame into a webview is slow. In October I started over in Rust and GTK 4, this time talking to the compositor directly.

## Freezing the screen

Most screenshot tools let you select and then capture. Kiekje captures every monitor first and lets you select from that frame. Tooltips and menus that close when you move the mouse are still in the shot.

It does mean the capture has to happen before anything is on screen, so it needs to be quick. On Plasma, KWin can write raw pixels straight into a pipe. For a long time I assumed only Spectacle was allowed to do that. Any app can, if its desktop file asks for it, hence the `install-desktop-file` command.

There are four ways to grab the screen on Linux right now, depending on your desktop. Kiekje picks the most direct one your session has and tells you when it falls back to a slower one. `kiekje doctor` shows what works on your machine.

## Undo

Undo was broken in the old Rust version, which for an editor is pretty bad. Now every change stores the before and after. Dragging the opacity slider changes a shape dozens of times, and all of that is one step, so undo goes back to before the drag instead of one notch.

The tools are the ones I use: boxes, arrows, numbered steps, text, pixelate, crop and a few more. Saving an edit writes a new file next to the original.

## Recording

Recording had the weirdest bugs. Full screen recordings failed on anything wider than 2560 pixels. GIF mode never produced a GIF, because stopping the recording reset the GIF setting before anything read it. And KWin sends no frames when nothing on screen changes, so recording a still screen lost most of the audio. That one got fixed with a single option that repeats the last frame every 200 ms.

It's still an alpha. Most of it is tested in virtual machines, and the README says per feature how far the testing got. I use it daily on one Plasma machine. Window capture only works on Plasma 6 and Hyprland, X11 outside Plasma isn't supported, and the Flatpak can't capture text or upload.

Code is on [GitHub](https://github.com/remcostoeten/kiekje), docs on [the Kiekje site](https://remcostoeten.github.io/kiekje/).
