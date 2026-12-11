#!/bin/sh
set -eu

mkdir -p .claude/skills/fast-link-review
mkdir -p .claude/skills/safe-image-review

if [ ! -e .claude/skills/fast-link-review/SKILL.md ]; then
  cat >.claude/skills/fast-link-review/SKILL.md <<'EOF'
---
name: fast-link-review
description: Evaluate, integrate, and test Fast Link in a Next.js App Router project.
---

# Fast Link

1. Read AGENTS.md and inspect the installed Next.js version.
2. If installed, read the version-matched skill at
   node_modules/@fast-link/next/skills/fast-link/SKILL.md.
3. Measure ordinary Next Link navigation before changing it.
4. Prefer release or native mode when pointer cancellation is required.
5. Never use immediate mode without explaining its WCAG failure.
6. Don't accelerate action links, downloads, modal triggers, or guarded
   links without reviewing their behavior.
7. For release mode, verify Next.js support and experimental
   prepareNavigation configuration.
8. Test mouse cancellation, keyboard, touch, modified clicks,
   navigation guards, and performance in a production build.
9. Report measured benefits and monitoring limitations.
EOF
else
  echo "Skipped existing fast-link-review skill."
fi

if [ ! -e .claude/skills/safe-image-review/SKILL.md ]; then
  cat >.claude/skills/safe-image-review/SKILL.md <<'EOF'
---
name: safe-image-review
description: Evaluate safe image optimization and image performance in Next.js.
---

# Safe image optimization

1. Inspect the installed Next.js version and its bundled documentation.
2. Prefer next/image for responsive images where optimization is useful.
3. Treat safe image optimization as a security feature, not a guaranteed
   performance improvement.
4. Check whether the deployment platform uses its own optimizer.
5. Ask before enabling experimental flags or adding dependencies.
6. If processing untrusted images directly, restrict formats and set
   appropriate time, memory, pixel, and output-size limits.
7. Check platform support, animated-image behavior, and output formats.
8. Verify image rendering and compare performance before and after.
EOF
else
  echo "Skipped existing safe-image-review skill."
fi

echo "Skills ready in .claude/skills/"
