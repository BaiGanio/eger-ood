# D20 — One customer table

- **Status:** Accepted
- **Date:** 2026-11-15
- **Rule:** [`plan/specs.md`, section 2, row D20](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

The dashboard showed the customers two times: in the main table and in a second table on the settings page (chapter 08 finding). The delete button was only in the second table. Two tables of the same data confuse the staff. The owner chose to remove the second table on 2026-11-15.

## Decision

The dashboard has one customer table. The settings page has no customer table. "Изтрий" (the bin button) is in the main table.

## Consequences

- The bin button calls `DELETE /api/customers/:id` (`staff/app.js`).
- A yes / no question comes first. It uses `ask()` in `staff/public/scripts.js`, not `confirm()` (specs section 8).
- The buttons in "Действия" depend on the list (D22): the "За известяване" list has only "Изпрати" or "Обадих се"; other views have only edit and delete.
- The main table does not show "Последен преглед". The date is in the edit window.
- A delete is final in the file. The daily copy (D27) is the only way back.

## Links

- Chapters: 08-dashboard-cleanup.md (git history)
- Code: [staff/app.js](../../../staff/app.js), [staff/public/scripts.js](../../../staff/public/scripts.js), [staff/public/index.html](../../../staff/public/index.html)
- Related: [D19](./D19-no-deactivate-function.md), [D22](./D22-cards-with-periods.md), [D27](./D27-daily-backup-only.md)
