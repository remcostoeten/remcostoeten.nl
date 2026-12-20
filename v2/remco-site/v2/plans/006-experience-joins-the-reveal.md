# 006: Make Experience a reveal section like its neighbours

- **Status**: DONE
- **Commit**: b850804
- **Severity**: MEDIUM
- **Category**: Cohesion & tokens
- **Estimated scope**: 1 file, about 3 lines

## Problem

Experience is the only home section that is a plain `<section>`. It has no `data-reveal` and never receives `data-shown`, which causes two bugs:

- It skips the entrance entirely. On load it is visible at first paint while Stack above it is still hidden or entering. Measured at 1440x900: Experience was fully visible at 1.1s while Stack was still a blank area.
- Its header underline never appears. `.ps-head::after` starts at `transform: scaleX(0)` and only becomes `none` under `.ps-sec[data-shown]` (`src/app/globals.css:184-191`). In the browser, the computed transform of `#experience .ps-head::after` stays `matrix(0, 0, 0, 1, 0, 0)` for the whole session, while Stack's is `none`.

```tsx
// src/core/components/home/experience/experience.tsx:1-21, current
import { CvSheet } from './cv-sheet'
import { ExperienceViews } from './experience-views'
import { ResumeToggle } from './resume-toggle'
import { Timeline } from './timeline'

import './experience.css'

export function Experience() {
    return (
        <section className='ps-sec' id='experience'>
            <header className='ps-head'>
                <h2>Experience</h2>
                <span className='ps-meta'>
                    <ResumeToggle />
                </span>
            </header>
            <div className='ps-body'>
                <ExperienceViews story={<Timeline />} cv={<CvSheet />} />
            </div>
        </section>
    )
}
```

## Target

Experience renders through `RevealSection`, exactly like Stack (`src/core/components/home/stack/stack.tsx:38`). It then takes part in the same entrance and stagger as its neighbours: the CSS first-paint entrance at 160ms after plan 005, or the scroll reveal when it starts below the viewport. Its underline draws with the shared 1000ms `var(--ease-out-quint)` rule.

```tsx
// target
import { RevealSection } from '@/core/components/ui/reveal-section'

import { CvSheet } from './cv-sheet'
import { ExperienceViews } from './experience-views'
import { ResumeToggle } from './resume-toggle'
import { Timeline } from './timeline'

import './experience.css'

export function Experience() {
    return (
        <RevealSection className='ps-sec' id='experience'>
            <header className='ps-head'>
                <h2>Experience</h2>
                <span className='ps-meta'>
                    <ResumeToggle />
                </span>
            </header>
            <div className='ps-body'>
                <ExperienceViews story={<Timeline />} cv={<CvSheet />} />
            </div>
        </RevealSection>
    )
}
```

## Repo conventions to follow

- `RevealSection` is imported from `@/core/components/ui/reveal-section` and takes the same props as `<section>`. Exemplar: `src/core/components/home/stack/stack.tsx:1` and `:38`.
- `Experience` stays a Server Component. `RevealSection` is already a client component that accepts server children.

## Steps

1. In `src/core/components/home/experience/experience.tsx`, add `import { RevealSection } from "@/core/components/ui/reveal-section";` as the first import.
2. Replace `<section className="ps-sec" id="experience">` with `<RevealSection className="ps-sec" id="experience">` and the closing `</section>` with `</RevealSection>`.

## Boundaries

- Do NOT change the timeline, the CV sheet or `experience.css`.
- Do NOT add `"use client"` to `experience.tsx`.
- Run this after plan 005. On its own it still fixes the underline, but Experience would then wait for hydration like Stack does today.
- If the file differs from the excerpt, STOP and report.

## Verification

- **Mechanical**: from `v2/remco-site/v2`, run `bunx oxlint src/core/components/home/experience`, `bunx oxfmt --check src/core/components/home/experience/experience.tsx` and `bunx tsc --noEmit -p .`. Expect no errors.
- **Feel check**: open `/` at 1440x900 with 6x CPU throttling and reload.
    - Experience enters after Stack, never before it.
    - The line under the "Experience" heading draws from left to right, like the one under "Stack".
    - On a short viewport (1440x600), Experience starts below the fold, stays hidden, and fades in when you scroll to it.
    - The Story/CV toggle and the timeline glow still work after the reveal.
- **Done when**: in the console, `getComputedStyle(document.querySelector('#experience .ps-head'), '::after').transform` returns `"none"` once the section is on screen.
