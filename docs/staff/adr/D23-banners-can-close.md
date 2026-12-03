# D23 — Each banner has a close button

- **Status:** Accepted
- **Date:** 2026-11-15
- **Rule:** [`plan/specs.md`, section 2, row D23](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

The dashboard shows banners on top: server stopped, no Twilio keys, file error, bad rows. A banner that the staff already know takes space on each page load. The staff asked for a close button (staff requests 6, chapter 08, 2026-11-15). A problem that comes back must still show.

## Decision

Each banner has a close button (×). A closed banner stays closed until a reload, or until its problem goes away and comes back. The red box of the server state in the menu has no close button.

## Consequences

- `staff/public/scripts.js` keeps the closed banners in a `Set` (`closedBanners`). `closeBanner(id)` adds one.
- When a problem goes away, its banner leaves the set. So the banner shows again when the problem comes back.
- The set is not saved. A reload shows all banners again.
- The server state stays visible in the sidebar at all times.
- Bad: a closed bad-rows banner does not come back for a new bad row until a reload.

## Links

- Chapters: 08-dashboard-cleanup.md (git history) (staff requests 6)
- Code: [staff/public/scripts.js](../../../staff/public/scripts.js), [staff/public/index.html](../../../staff/public/index.html)
- Related: [D22](./D22-cards-with-periods.md)
