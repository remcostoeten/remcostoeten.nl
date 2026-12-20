# Animation plans

Plans from `improve-animations` audits: 001 to 004 cover the tool tooltips (`src/core/components/tools/components/tool-panel.css` and `tip-warmth.tsx`), 005 and 006 cover the home page load entrance (`reveal-section.tsx`, `shell.css`, `experience.tsx`), 007 covers the Island like toast in the heart feedback prototype.

| #   | Plan                                                                                               | Severity | Status |
| --- | -------------------------------------------------------------------------------------------------- | -------- | ------ |
| 001 | [Use the site's ease-out token for tooltips](001-tooltip-ease-token.md)                            | MEDIUM   | DONE   |
| 002 | [Make tooltip exits opacity-only and faster](002-tooltip-exit-opacity-only.md)                     | LOW      | DONE   |
| 003 | [Show follow-up tooltips with no animation at all](003-tooltip-warm-instant.md)                    | HIGH     | DONE   |
| 004 | [Show tooltips on hover only for a fine pointer](004-tooltip-hover-pointer-only.md)                | MEDIUM   | DONE   |
| 005 | [Reveal the first viewport with CSS, in document order](005-reveal-first-viewport-without-js.md)   | HIGH     | DONE   |
| 006 | [Make Experience a reveal section like its neighbours](006-experience-joins-the-reveal.md)         | MEDIUM   | DONE   |
| 007 | [Give the Island like toast one clean entrance and one clean exit](007-island-toast-in-and-out.md) | HIGH     | DONE   |

## Order

Run them in number order: 001, 002, 003, 004. They all edit the same CSS block, and each excerpt assumes the plans before it are done.

- 002 depends on 001 (uses the token).
- 003 depends on 002 (its 500ms warm moment is 350ms delay plus the 150ms entrance set in 002).
- 004 depends on 002 (splits the shown rule that 002 writes).

Run 005 before 006. They touch different files, but 006 only puts Experience in order once 005 has moved the entrance of on-screen sections to CSS. On its own, 006 still fixes the missing Experience header underline.

007 stands alone.
