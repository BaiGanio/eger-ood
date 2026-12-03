# D11 — The staff guide is part of the staff app

- **Status:** Accepted
- **Date:** 2026-11-15
- **Rule:** [`plan/specs.md`, section 2, row D11](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

The staff need a guide. The owner decided its form in chapter 10 (2026-11-15). The staff read only the help page; `staff/ИНСТРУКЦИЯ.md` is for the person who helps. Each click must be one step, with a screenshot on fake data. The first form was one page, `staff/public/help.html`. The same day the owner changed it to one page per task.

## Decision

The guide is in the staff app, in Bulgarian, with screenshots on fake data. One page per task. "Помощ" in the sidebar opens the task list. The staff print a task or save it as PDF from the browser. There is no separate PDF, no paper sheet and no video.

## Consequences

- The pages are `staff/public/help/*.html`. `staff/public/help/index.html` is the contents list.
- The task list has one home: `staff/public/help/js/tasks.js` (`HELP_TASKS`). The sidebar (`toggleHelpMenu()` in `staff/public/scripts.js`), the contents and the "back / next" links (`help-nav.js`) read it.
- `staff/public/help/help.css` has the look and the print rules.
- `staff/tools/guide-shots.mjs` makes the screenshots with Playwright (installed with `--no-save`). It never clicks "Изпрати SMS".
- `staff/test/public.test.js` checks that each written task has its page, and each page is in the list.
- Task 11 is the practice page "Упражнения" (`help/practice.html`, chapter 15).
- Bad: the message texts are in two places, the code and `help/errors.html`. A change of a message must go into both.
- Bad: each change of the dashboard needs new text and new screenshots. `plan/to-do.md` lists the open ones.
- Bad: D11 and chapter 10 say "10 tasks" in places; there are 11.
- No help text for D28 before the answer to O7.

## History

- 2026-11-15: one page, `staff/public/help.html`, then one page per task (owner OK). On 2026-11-16 all guide files moved into `staff/public/help/`.

## Links

- Chapters: 10-staff-guide.md (git history), 15-manual-tests.md (git history), [to-do.md](../../../plan/to-do.md)
- Code: [staff/public/help/](../../../staff/public/help/), [staff/public/help/js/tasks.js](../../../staff/public/help/js/tasks.js), [staff/tools/guide-shots.mjs](../../../staff/tools/guide-shots.mjs), [staff/ИНСТРУКЦИЯ.md](../../../staff/%D0%98%D0%9D%D0%A1%D0%A2%D0%A0%D0%A3%D0%9A%D0%A6%D0%98%D0%AF.md)
- Related: [D28](./D28-one-plate-one-row.md), [D38](./D38-staff-docs-and-adrs.md)
