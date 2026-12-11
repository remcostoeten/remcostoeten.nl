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
