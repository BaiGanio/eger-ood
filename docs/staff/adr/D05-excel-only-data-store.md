# D05 — One Excel file is the only data store

- **Status:** Accepted
- **Date:** 2026-11-13
- **Rule:** [`plan/specs.md`, section 2, row D5](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

Before chapter 05, the data was in `data/customers.json`. The staff work better with Excel than with a JSON file. The dashboard and Excel must use the same file, so there is only one truth. An Excel file brings risks: Excel can lock the file, a write can stop half way, the staff can type a bad value or delete rows. Chapter 05 lists each risk and its answer.

## Decision

One Excel file, `клиенти.xlsx`, holds all data of the staff app. There is no database and no second file of customer data. The staff can open and edit the file by hand in Excel.

```mermaid
flowchart LR
  browser["Dashboard in the browser"] --> app["app.js routes"]
  app --> store["lib/store.js"]
  store --> file["Excel file клиенти.xlsx"]
  excel["Staff in Excel"] --> file
```

## Consequences

- `staff/lib/store.js` is the only code that touches the file (repository pattern). Its public functions are `readData()` and `writeData(data)`.
- The library is `exceljs`. The `xlsx` npm package is not allowed (specs section 6).
- Each request reads the file fresh. A hand edit shows after a page reload.
- The sheets are "Клиенти", "Настройки", "Почивни дни" and "Официални празници" (`SHEETS`).
- A write goes to a temp file, then a rename puts it over the real file (`saveWorkbook()`).
- A write changes the workbook in place. Bad rows and columns of the staff stay in the file.
- A bad row gives `{ sheet, row, reason }` in `problems`. Good rows still load. `GET /api/data-problems` and a banner show the list.
- The lock check runs before a write and before an SMS send (`isLocked()`, `assertWritable()`). A lock is the file `~$клиенти.xlsx`, `EBUSY`, or, on Windows only, `EPERM` / `EACCES` (`isLockError()`).
- The writes run one at a time (`oneAtATime()`).
- An Excel date cell is read and written with UTC parts, only in `staff/lib/dates.js` (`excelDateToText()`, `textToExcelDate()`).
- `ensureDataFile()` makes an empty file with all sheets when there is none.
- Bad: one PC only. Two apps on one shared file can still lose a change; the write queue works inside one running app.
- Bad: with the file open in Excel, a save is refused with "Затворете файла в Excel…". On a Mac, Excel does not lock the file; the lock file is the only sign.
- Later rules build on this one: daily backup (D27), wait file for a sent SMS (D30), computed columns (D31).

## Links

- Chapters: 05-excel-storage.md (git history), 17-computed-columns.md (git history)
- Code: [staff/lib/store.js](../../../staff/lib/store.js), [staff/lib/paths.js](../../../staff/lib/paths.js), [staff/lib/dates.js](../../../staff/lib/dates.js), [staff/test/store.test.js](../../../staff/test/store.test.js)
- Specs: [section 7, data safety rules](../../../plan/specs.md#7-data-safety-rules-excel)
- Related: [D27](./D27-daily-backup-only.md), [D30](./D30-sent-sms-never-lost.md), [D31](./D31-computed-columns-in-excel.md)
