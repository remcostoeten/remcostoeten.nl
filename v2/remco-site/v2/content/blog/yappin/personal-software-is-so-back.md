---
title: 'Maybe personal software is so back'
publishedAt: '2026-12-18'
summary: 'I keep building tools that have exactly one user: me. A fan daemon, a screenshot app, a phone webcam bridge. Agents made that cheap enough to be normal again. Here is what I have been shipping for an audience of one.'
tags: ['Personal', 'Build Log', 'Linux', 'AI']
topic: 'Personal'
author: 'Remco Stoeten'
slug: 'personal-software-is-so-back'
draft: false
---

When I started out, half the software on my machine was stuff people had written for themselves. A batch file that renamed photos. A tiny tray app that did one thing. Somewhere along the way that stopped. Everything became a SaaS with a pricing page, and writing your own tool started to feel like a waste of a weekend.

This year I wrote more tools for myself than in the five years before it. Each one exists because something on my machine annoyed me, and I'm the only one who uses them.

Agents are a big part of why. They don't write perfect code, but they do write the systemd unit, the config parser, the TUI layout and the DBus boilerplate. That was always where I lost interest. Now I review that part and spend my own time on what the tool does and how it feels.

I also stopped caring whether anyone else wants it. A tool for one person needs no onboarding and no settings for setups I don't have. waaier knows which header on my motherboard is the pump and leaves it alone.

## What I built for myself

### waaier

My GPU fans stalled below about 50% and kicked back on every few seconds. CoolerControl was installed, but I wanted curves I could shape while watching the temperatures move. So I wrote waaier, Dutch for "a fan". It's a Go daemon that reads a temperature per fan every second, smooths it, and writes the duty to the motherboard headers through hwmon and to the NVIDIA card through NVML. The editor is a separate terminal UI that only edits the config file, so it never needs root.

The GPU floor is 50% because that's where my card stops stalling. I never checked anyone else's card.

### Kiekje

A screenshot app for Linux. It grabs the screen the moment you press the key, shows you that frozen frame, and lets you pick the part you want. Then it copies, saves and keeps it in a gallery. It's written in Rust with GTK4 and targets KDE Plasma and Hyprland on Wayland, which meant writing capture backends for KWin, the desktop portal and wlroots. I test the GNOME path in a VM, because I don't use GNOME.

### Phonedrop

I wanted my iPhone as a webcam without installing some app from the App Store that wants an account. Phonedrop is a small Python server on my PC. The phone opens a web page, and the camera goes over WebRTC, or as JPEG frames into ffmpeg, into a virtual webcam device. It has its own tray icon, written against DBus directly with only the standard library, and it idles at about 26 MB.

Later it got crop, tilt, zoom, blur boxes, and a remote so I can adjust the phone's picture from my desktop.

### Kearn

Kearn is my desktop automation layer for Linux: keybinds, devices, lights, a command palette that runs my own scripts, and a local MCP server so agents can use the same actions I use. It's where my keyboard remaps live, and where I fix things when a new keyboard sends Meta instead of Alt.

### epicctl

I give a GitHub milestone to a fleet of headless Claude Code agents, and epicctl runs it. It starts tasks in waves, refuses to start one while its dependencies are still open, and shows a live dashboard in the terminal. It started as one Python file with curses and is now a Go binary on top of my own TUI library.

## It breaks on me too

I'm also the only tester. Kearn once exported my keybinds without the device IDs, and applying that export gave my keyboard no remaps at all. I found out by typing.

Agents also make it easy to build more than I can maintain. waaier still isn't a git repo.

So maybe personal software isn't back for everyone. On my machine it is. Writing it myself used to be the last thing I tried, and now it's usually the first.

The public stuff I shipped this year is in [What I've been shipping lately](/blog/what-ive-been-shipping-lately).
