# D27 — Backup: the daily copy only

- **Status:** Accepted
- **Date:** 2026-11-15
- **Rule:** [`plan/specs.md`, section 2, row D27](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

The staff can delete rows by accident, and a bad save can damage the file. Chapter 05 added a daily copy. On 2026-11-15 the staff asked for a backup button. Chapter 09 built "Копие на USB" (a sidebar button and the route `GET /api/backup-copy`). In chapter 10 the owner removed it on the same day.

## Decision

The daily copy stays: one copy a day, 30 kept, in `backups/`. There is no "Копие на USB" button.

## Consequences

- `backupOncePerDay()` in `staff/lib/store.js` copies the file before the first write of each day. `KEEP_BACKUPS = 30`.
- The copy is `backups/клиенти-YYYY-MM-DD.xlsx` in the data folder (`backupFile()`, `backupDir()` in `staff/lib/paths.js`).
- A day with no save has no copy. So 30 copies are the last 30 days with a save, not 30 calendar days.
- Since D31 the first page load of a day saves the file. So each day the app is opened has a copy.
- A restore is by hand, with help (help task 9, grey box "само с помощ").
- The copies are in the data folder, on the same disk as the file.

## History

- 2026-11-15: a "Копие на USB" button was built in chapter 09 and removed in chapter 10, with its route and 4 tests.

## Links

- Chapters: 05-excel-storage.md (git history), 09-packaging.md (git history), 10-staff-guide.md (git history)
- Code: [staff/lib/store.js](../../../staff/lib/store.js), [staff/lib/paths.js](../../../staff/lib/paths.js)
- Related: [D05](./D05-excel-only-data-store.md), [D31](./D31-computed-columns-in-excel.md)
