---
title: 'Maybe personal software is so back'
publishedAt: '2026-12-18'
summary: 'I keep building tools that have exactly one user: me. A command palette for my whole desktop, a screenshot app, a screen recorder, an AirDrop for my iPhone. Agents made that cheap enough to be normal again. Here is what I have been shipping for an audience of one.'
tags: ['Personal', 'Build Log', 'Linux', 'AI']
topic: 'Personal'
author: 'Remco Stoeten'
slug: 'personal-software-is-so-back'
draft: false
---

When I started out, half the software on my machine was stuff people had written for themselves. A batch file that renamed photos. A tiny tray app that did one thing. Somewhere along the way that stopped. Everything became a SaaS with a pricing page, and writing your own tool started to feel like a waste of a weekend.

I did keep trying. My GitHub is full of personal dashboards from the last few years, and their descriptions say how that went: "a personal all-in-one panel with dozens of half-finished features", "a board for tracking your ideas and tasks, or graveyard is a better name", "legacy project which I never finished".

This year went differently. Since June I've built about 150 tools for myself, and they get finished. Seven of them are running as background services while I write this.

Agents are a big part of why. They don't write perfect code, but they do write the systemd unit, the config parser, the TUI layout and the DBus boilerplate. That was always where I lost interest. Now I review that part and spend my own time on what the tool does and how it feels.

I also stopped caring whether anyone else wants it. A tool for one person needs no onboarding and no settings for setups I don't have. My command palette knows my scripts, my lights and my keyboard profiles, and nothing else.

## What I built for myself

### Kearn

Kearn is my desktop automation layer for Linux. It started as a keybind manager and now runs most of my PC:

- **Keyboards:** remaps on every layer and macros, written to the keyboard's own firmware through VIA, plus keyd remaps below the compositor.
- **Mice:** DPI, button remaps and RGB.
- **Lights:** my smart lamps, from a key, a macro, the palette or my voice.
- **The PC itself:** case RGB through OpenRGB, monitor brightness over DDC/CI, display scale and HDR, KDE and Hyprland window rules, fan curves.
- **Processes:** end, suspend or reprioritise them, or kill whatever is holding a port.

A Rust daemon holds the state, every module registers its actions with it, and a Tauri app shows them.

The part I use all day is the palette. Ctrl+Space opens it over whatever window I'm in. It finds apps, files, pages and every action of every module, and it takes arguments inline: `brightness 40` or `lights on` runs on Enter. Typing a module's name scopes the search to that module. My own scripts show up too: any executable in `~/.config/kearn/commands` with a small header comment becomes a palette command, and `gh {q}`-style quicklinks are my own search bangs. Escape switches to vim keys, because of course it does.

Kearn also runs a local MCP server, so agents can use the same actions I use. When an agent changes a keybind, it goes through the same preview and confirm step that I go through in the UI.

### Kiekje

A screenshot app for Linux. It grabs the screen the moment you press the key, shows you that frozen frame, and lets you pick the part you want. Then it copies, saves and keeps it in a gallery. It's written in Rust with GTK4 and targets KDE Plasma and Hyprland on Wayland, which meant writing capture backends for KWin, the desktop portal and wlroots. I test the GNOME path in a VM, because I don't use GNOME.

It's on the AUR now, as an alpha. One KDE machine has run it in daily use: mine.

<KiekjeTrigger />

### remcorder

A screen recorder. A Go daemon does the recording through gpu-screen-recorder, and a small Qt window, a tray icon and a command line client all control that same recording. Closing the window doesn't stop it, and a keyboard shortcut can pause it from anywhere.

It can keep the last 15 to 120 seconds in memory, so I can save something after it happened. It also shows keystrokes, lets me draw on screen and trims a recording into a copy without touching the original.

### Kuizer

Building 150 tools leaves a mess behind. Every Rust project grows a `target` folder, every web project a `node_modules`, and my disk kept filling up. Kuizer is the cleaner I wrote for that, with a command line, a terminal UI and a desktop app. It finds build output, caches, old toolchains, unused Docker images, large files and duplicates, and it can put a trashed item back if I change my mind.

It keeps a history of what it removed. Since October that adds up to 2.9 TiB, on a disk that holds less than one. This week it also removed the `node_modules` of the site you're reading this on, while I was working on this post.

### todo and alarms

I've tried pretty much every todo app. They all want me to open a window, and most of my day happens in a terminal. So `todo` lives there, and it's my most used tool by a wide margin: it shows up 607 times in my shell history. Under it is a Rust daemon with a SQLite database, a tray icon, a focus timer and a web UI that a thin Tauri window wraps, for the rare moment I want to see everything at once.

Next to it sits `current-time`, a world clock where I set an alarm in one line. Alarms come back after a reboot, back in the tray where I left them.

### Phonedrop

An iPhone and a Linux PC don't talk to each other. Apple keeps AirDrop, Continuity Camera and Find My for Apple devices, so Phonedrop does all three for me.

It's a small Python server on my PC with a web app I installed on the phone's home screen. Files and text go both ways through a shared folder, the page updates live, and an upload from the phone shows a notification on my desktop. The same page turns the phone into a webcam: the camera goes over WebRTC, or as JPEG frames into ffmpeg, into a virtual webcam device, with crop, tilt, zoom, blur boxes and a remote to adjust the picture from my desktop. And when the phone is lost somewhere in the house, `phonedrop ring` sends it a critical alert through the Bark app, which rings even on silent.

It has its own tray icon, written against DBus directly with only the standard library, and it idles at about 26 MB.

### And a lot of small stuff

Most of the 150 are tiny. `copy` puts files, folders and git remotes on the clipboard, `commit` lets me write a commit message without quotes, `syk` searches folder names, file names and contents at once and `ports` shows the dev servers that are running and kills the ones I pick. None of them would survive a product meeting. Together they're most of how I use my computer.

## It breaks on me too

I'm also the only tester. Kearn once exported my keybinds without the device IDs, and applying that export gave my keyboard no remaps at all. I found out by typing.

Agents also make it easy to build more than I use. I wrote a fan control daemon this autumn, with curves per motherboard header and a terminal editor. It worked, it moved into Kearn, and I've barely touched it since. I have 163 projects on Vercel and 40 Workers on Cloudflare, and while writing this I had to look up what some of them were.

So maybe personal software isn't back for everyone. On my machine it is. Writing it myself used to be the last thing I tried, and now it's usually the first.

The public stuff I shipped this year is in [What I've been shipping lately](/blog/what-ive-been-shipping-lately).
