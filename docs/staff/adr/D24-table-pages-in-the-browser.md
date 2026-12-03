# D24 — The table shows one page of rows

- **Status:** Accepted
- **Date:** 2026-11-15
- **Rule:** [`plan/specs.md`, section 2, row D24](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

The test data has more than 70 customers, and a real file can have hundreds. One long table is hard to read. The staff asked for pages (staff requests 7, chapter 08, 2026-11-15). The cards must still count all customers.

## Decision

The customer table shows one page: 25 (default), 50 or 100 rows. The split is in the browser only. The server still sends all customers. Under the table: "Показани 26–50 от 312", page buttons and "Редове". A new search, filter, card or period goes to page 1. A send, edit or delete keeps the page.

## Consequences

- The rules are in `staff/public/pages.js`: `PAGE_SIZES`, `pageCount()`, `clampPage()`, `pageButtons()`. `pageButtons()` gives the first, the last, two on each side, and a gap mark.
- Tests: `staff/test/pages.test.js`.
- `GET /api/customers` has no page parameter. The cards count all customers.
- The chosen page size lives until a reload.
- Bad: each load sends all customers to the browser. A speed check with 5000 customers was fast on the developer Mac ([progress.md](../../../plan/progress.md), chapter 17).

## Links

- Chapters: 08-dashboard-cleanup.md (git history) (staff requests 7)
- Code: [staff/public/pages.js](../../../staff/public/pages.js), [staff/public/scripts.js](../../../staff/public/scripts.js), [staff/test/pages.test.js](../../../staff/test/pages.test.js)
- Related: [D22](./D22-cards-with-periods.md), [D36](./D36-vehicle-filter.md)
