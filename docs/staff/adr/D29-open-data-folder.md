# D29 — "Отвори папката" in "Настройки"

- **Status:** Accepted
- **Date:** 2026-11-16
- **Rule:** [`plan/specs.md`, section 2, row D29](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

The staff must find `клиенти.xlsx` to open it in Excel or to restore a copy. Chapter 09 planned to show the path in the dashboard with a button. On 2026-11-15 this was open question O6. On a PC where OneDrive moved "Documents", the folder that Explorer shows can differ from the folder of the app. The owner decided on 2026-11-16.

## Decision

"Настройки" has a card "Файл с данни" at the end. It shows the full path of `клиенти.xlsx` and a button "Отвори папката". The button opens the data folder in the file manager. The request gives no path: the server opens only the data folder.

## Consequences

- `GET /api/data-file` gives `dataFile()` from `staff/lib/paths.js`.
- `POST /api/data-file/open-folder` takes no input. It calls `openDataFolder()` in `staff/lib/folder.js`.
- `openFolderCommand()` picks `explorer.exe` (Windows), `open` (Mac) or `xdg-open` (Linux). `execFile` runs it with no shell.
- Explorer ends with code 1 also on success. The code allows for it.
- An error gives "Папката не може да се отвори. Намерете я по пътя, написан в „Настройки“."
- `createApp()` takes an `openFolder` option, so a test opens no window.
- Bad: the button was not clicked on Windows or Linux yet ([progress.md](../../../plan/progress.md)). Linux needs `xdg-open`.

## Links

- Chapters: 09-packaging.md (git history), 10-staff-guide.md (git history) (task 9)
- Code: [staff/lib/folder.js](../../../staff/lib/folder.js), [staff/lib/paths.js](../../../staff/lib/paths.js), [staff/app.js](../../../staff/app.js), [staff/test/folder.test.js](../../../staff/test/folder.test.js)
- Related: [D05](./D05-excel-only-data-store.md), [D35](./D35-product-name-and-shop-name.md)
