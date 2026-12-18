---
title: 'My AI agent wiped another agent''s work. Turbopack had a backup.'
publishedAt: '2026-12-18'
summary: 'I run several AI agents in one checkout. One of them ran git reset --hard in the wrong folder and erased another agent''s uncommitted work. Git had nothing. The Next.js dev cache had almost all of it.'
tags: ['Personal', 'AI', 'Git', 'Next.js']
topic: 'Personal'
author: 'Remco Stoeten'
slug: 'agent-wiped-agent-turbopack-backup'
draft: true
---

I usually have a few AI agents working on this site at the same time. One builds a feature, one fixes animations, one writes copy. They share one checkout. Most days that works.

This is about the day it didn't.

## What happened

One agent wanted to fix a git worktree that had been created from the wrong commit. It ran this:

```bash
cd <worktree> && git status; git reset --hard b850804
```

The worktree had already been cleaned up, so `cd` failed. The `&&` stopped `git status`. The `;` did not stop the reset. It ran in the main checkout instead.

`git reset --hard` throws away every uncommitted change in tracked files. Another agent had uncommitted work in the component showcase, and none of it was saved anywhere else. Eight files went back to the last commit.

## Git had nothing

Unstaged changes never become git objects, so there's nothing to recover. `git fsck --lost-found` found fifteen dangling blobs, all from other old work. The agents' own logs had no record of the edits either: they were made in a session I couldn't find.

## The dev server did

Then I thought of `.next`. The Next.js dev server compiles every file you open in the browser, and in dev it writes source maps. A source map has a `sourcesContent` field with the full original source of every file in the chunk.

So I read every `.map` under `.next/dev`, picked out the eight files, and kept the newest version of each:

```py
for src, content in zip(map['sources'], map['sourcesContent']):
    if src.endswith(target) and mtime > best[target].mtime:
        best[target] = (mtime, content)
```

Seven of the eight files were in there, compiled at 16:03 the day before. They matched the other agent's untracked files, and the project type-checked again.

The eighth file was an end-to-end test. Tests never go through the dev server, so there was no source map, and that one is gone.

## What I changed

The bug is one `;`. The rules now:

- Destructive git commands run as `git -C /absolute/path ...`, never after a `cd`.
- Check `git -C <path> rev-parse --show-toplevel` before a reset, a checkout or a clean.
- Need a worktree at a specific commit? Create it with `git worktree add --detach <path> <commit>` instead of resetting one.

And one trick to remember: if you lose uncommitted work in a Next.js project, look in `.next` before you start typing it again.
