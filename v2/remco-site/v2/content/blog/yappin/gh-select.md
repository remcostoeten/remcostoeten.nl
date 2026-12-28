---
title: 'gh-select 2.5.0 has just been released'
publishedAt: '2026-10-03'
updatedAt: '2026-12-18'
summary: 'gh-select 2.5.0 is out. Smarter search, rate limits, clones found anywhere, a redesign and new themes.'
tags: ['Personal', 'CLI', 'Go', 'Open Source']
topic: 'Personal'
author: 'Remco Stoeten'
slug: 'gh-select'
draft: false
---

gh-select 2.5.0 has just been released.

<Video src="/blog/gh-select-demo.mp4" description="Screen recording without sound: gh-select in a terminal. It filters my repositories, searches GitHub for charmbracelet/bubbletea, opens the actions menu, selects the examples and tutorials folders for a partial clone and previews the README." width="1200" height="680" loop muted autoPlay playsInline className="my-8" />

It's a `gh` extension that lists your repos, your starred repos and all of GitHub in one searchable list. Pick one to clone, open or pull it, read its releases, or browse its files without cloning. Mark folders and it clones only those.

I built it because `gh` has one way to clone: `gh repo clone owner/repo`. I never remember the exact repo name, so I'd open GitHub, find it, copy it, go back to the terminal and paste it. That's a lot of steps for a clone. The folder thing is the same story: `git clone --filter=blob:none --sparse` plus a sparse checkout works, but I never remember the flags either.

Since 2.4.0 I've added:

- Search that takes `owner/repo`, `owner repo`, URLs, SSH remotes and whole `git clone` commands
- `gh select limits` to see your API rate limits
- Local clones found anywhere under your home dir
- A redesign with aligned columns and Nerd Font icons
- Five new themes plus custom themes
- Fork tags and every language a repo uses in the details
- Every command as `limits`, `-l` or `--limits`, with typo suggestions

## examples

```bash
cli lang:go is:mine
is:local is:fork
git clone https://github.com/charmbracelet/bubbletea
```

In the file browser: `space` marks, `c` partial clones, `s` saves without git, `b` switches branch or tag.

## usage

```bash
gh select doctor
gh select limits
gh select refresh
gh select -d ~/dev
gh select -p
```

`-p` prints the picked repo's path, so you can cd into any repo:

```bash
ghcd() { local dir; dir=$(gh select --print-path) && cd "$dir"; }
```

## install

```bash
gh extension install remcostoeten/gh-select
```

## links

- [Repo](https://github.com/remcostoeten/gh-select)
- [Release notes](https://github.com/remcostoeten/gh-select/releases/tag/v2.5.0)
- [Changelog](https://github.com/remcostoeten/gh-select/blob/master/CHANGELOG.md)
