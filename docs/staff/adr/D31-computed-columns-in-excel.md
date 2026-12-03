# D31 — Three computed columns in the Excel file

- **Status:** Accepted
- **Date:** 2026-11-16
- **Rule:** [`plan/specs.md`, section 2, row D31](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

On 2026-11-13 the owner said: "Следващ преглед" and "Напомняне на" are not in the file (chapter 05). Specs section 4 says: do not store what can be computed. On 2026-11-16 the staff asked to see the status and the reminder day in Excel. The owner said yes (chapter 17).

## Decision

The sheet "Клиенти" has three grey columns at the end: "Следващ преглед", "Напомняне на", "Статус". They are a copy of what the dashboard shows. The app writes them on each save, and a read writes them again when a value is old. The app never reads them as data. An old file gets them after the last column in use.

## Consequences

- `CUSTOMER_COLUMNS` in `staff/lib/store.js` marks them `computed: true` and `appOnly: true` (grey).
- `computedValues()`, `writeComputedCells()`, `computedIsOld()`, `addMissingColumns()` do the work. `STATUS_NAMES` and `statusName()` give the words ("Обадено" after a call, D34).
- `readData()` calls `refreshComputed()` when a value is old: a new day, a hand edit, a new day off. It loads the file fresh inside `oneAtATime()`, so it cannot put back old data.
- A value that the staff type there is overwritten.
- With the file open in Excel the columns stay old until the next page load with a free file. The dashboard is always right.
- The first page load of a day saves the file. So a backup copy comes each day the app is opened (D27).
- Bad: a page load is slower. With 5000 customers on the developer Mac: 0.19 s, was 0.11 s.
- Bad: the status is computed two times on a page load: in the store and in `loadData()` in `staff/app.js`.
- Bad: if the staff rename a header, the app adds a new column and the old one stays with old values.
- `writeHolidayCheck()` does not write the columns. The next page load sees the difference and saves.

## History

- 2026-11-13: no computed column in the file.
- 2026-11-16: this rule.

## Links

- Chapters: 17-computed-columns.md (git history), 05-excel-storage.md (git history)
- Code: [staff/lib/store.js](../../../staff/lib/store.js), [staff/lib/reminders.js](../../../staff/lib/reminders.js), [staff/test/store.test.js](../../../staff/test/store.test.js)
- Specs: [section 4, architecture rules](../../../plan/specs.md#4-architecture-rules), [section 7](../../../plan/specs.md#7-data-safety-rules-excel)
- Related: [D05](./D05-excel-only-data-store.md), [D27](./D27-daily-backup-only.md)
