# D10 — No framework and no build step

- **Status:** Accepted
- **Date:** 2026-11-13
- **Rule:** [`plan/specs.md`, section 2, row D10](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

The plan of 2026-11-13 set the tools for both apps. The old dashboard was plain HTML, CSS and JavaScript with Bootstrap from a CDN. One developer keeps the code, and the owner reviews each change. Chapter 08 cleaned `scripts.js` and kept plain JavaScript ("Do not do here: no framework, no build step").

## Decision

No framework and no build step. The code is plain HTML, CSS and JavaScript. Bootstrap comes from the CDN.

## Consequences

- The browser gets the files of `staff/public/` as they are. `scripts.js` is an ES module.
- Some browser modules are shared with the engine and the tests: `sms-text.js`, `card-lists.js`, `pages.js`, `calendar.js`. Node tests import them directly.
- The engine is Node ESM (`import`, `async` / `await`). The tests use `node --test`.
- The run-time packages are few: `express`, `exceljs`, `dotenv`, `twilio` (`staff/package.json`). A new package needs a reason in the commit message (specs section 8).
- Bootstrap 5.3.2 and Bootstrap Icons come from `cdn.jsdelivr.net`. The `Content-Security-Policy` in `staff/lib/guard.js` allows that host.
- `npm run build` (D32) packs the files and Node into one file with `caxa`. The code goes in as it is. There is no compile or bundle step.
- Bad: the page loads Bootstrap from the CDN with no integrity check ([progress.md](../../../plan/progress.md), chapter 07 finding).
- Bad: the same markup is written by hand in more places; `scripts.js` is a big file.

## Links

- Chapters: 01-goals-and-design.md (git history), 08-dashboard-cleanup.md (git history), 09-packaging.md (git history)
- Code: [staff/public/index.html](../../../staff/public/index.html), [staff/public/scripts.js](../../../staff/public/scripts.js), [staff/lib/guard.js](../../../staff/lib/guard.js), [staff/package.json](../../../staff/package.json)
- Specs: [section 8, code rules](../../../plan/specs.md#8-code-rules)
- Related: [D32](./D32-build-and-release-on-github.md)
