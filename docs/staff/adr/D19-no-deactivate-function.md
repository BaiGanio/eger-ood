# D19 — No "Деактивирай" function

- **Status:** Accepted
- **Date:** 2026-11-15
- **Rule:** [`plan/specs.md`, section 2, row D19](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

The old app had the buttons "Активирай" / "Деактивирай", the status "Деактивиран", a filter entry and the route `toggle-disabled`. The Excel file had the column "Активен" (Да / Не, with a drop-down). The staff do not use this function (owner, 2026-11-15).

## Decision

The staff app has no "Активирай" / "Деактивирай" function and no status "Деактивиран". The app ignores the old Excel column "Активен" and does not delete it. A new file does not have it.

## Consequences

- `statusOf()` in `staff/lib/reminders.js` has no `disabled` status. The route `toggle-disabled` is gone.
- `CUSTOMER_COLUMNS` in `staff/lib/store.js` has no "Активен". An old file keeps the column as an unknown column of the staff: the store does not read or change it.
- A test in `staff/test/store.test.js` loads an old file with "Активен": "Не" has no effect and the column stays.
- To stop the reminders for a customer, the staff delete the customer (specs section 5).
- Bad: a customer with "Не" in an old file is now a normal customer and can get an SMS. The owner must look at such rows in the real file before the staff use the new version.

## Links

- Chapters: 08-dashboard-cleanup.md (git history) (staff requests, owner 2026-11-15), 05-excel-storage.md (git history)
- Code: [staff/lib/reminders.js](../../../staff/lib/reminders.js), [staff/lib/store.js](../../../staff/lib/store.js), [staff/test/store.test.js](../../../staff/test/store.test.js)
- Related: [D20](./D20-one-customer-table.md), [D21](./D21-overdue-and-one-sms-per-cycle.md)
