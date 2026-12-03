# 12. Known risks

Weak points found while the docs were written (chapter 22, 2026-12-03). They are **not fixed**. The owner decides each fix. A fix goes to its own chapter, with a test that fails before the fix. When a risk is fixed, remove it here.

| # | Risk | Where | Effect | Chance |
|---|---|---|---|---|
| R1 | Two writes at the same time can lose one change. | `app.js` routes call `loadData()` outside the write queue, then `writeData(data)` with the full list. `applyCustomers()` in `lib/store.js` deletes each file row whose ID is not in that list. | Two quick saves (two browser tabs, or a save while a send saves) can drop the customer or the change of the first one. | Low: one user, one tab. |
| R2 | A GET request can write the file. | `readData()`: new IDs (`persistNewIds()`), pending SMS marks (`applyPendingSends()`), old computed columns (`refreshComputed()`). | A page load changes the file and makes the daily backup. Surprise for a reader of the code. It is on purpose (D30, D31), but not clear from the route names. | Every day (first load). |
| R3 | A save clears the SMS and call marks of an old cycle. | `withComputed()` sets `smsSentAt` and `calledAt` to null when they are older than the cycle; the routes save that object. | The history of old SMS is lost from the file after any save. The rules need only this cycle, so no wrong status. | Every save. |
| R4 | `NOT_SAVED` gives HTTP 500. | `app.js` error map has no entry for `NOT_SAVED`. | The browser still shows the right Bulgarian message (the body has it). Only the code is not clear. | Rare (the SMS went out and no file could be written). |
| R5 | The comments say the holiday check runs at start. The code runs it only at `GET /api/customers` and `GET /api/holidays`. | `lib/holiday-check.js` header, `server.js` | No effect: the page loads at once after start. Only the comment is wrong. | — |
| R6 | CDN files have no `integrity` attribute. | `public/index.html`, help pages | A changed file on the CDN could run in the page. The CSP allows only `cdn.jsdelivr.net`. | Very low. |
| R8 | `persistNewIds()` saves the file outside the write queue. | `readData()` in `lib/store.js` | A new-ID save and a queued save can run at the same time. Specs section 7 says one write at a time. | Low: only after the staff add rows in Excel with no ID. |
| R9 | One page load reads the file five or more times. | `init()` in `public/scripts.js` loads customers, template, holidays, settings, problems in parallel; each route reads the whole file; the holiday check reads it once more. | Slow with a big file. More chances to meet a lock. | Every page load. |
| R10 | `lib/store.js` imports `lib/reminders.js` (`withComputed()` for the computed columns, D31). Specs section 4 puts the store below the rules: "a lower layer never imports a higher one". | `lib/store.js` | No bug. The rule text and the code do not agree. Fix the text of specs section 4 (the pure rules are the lowest layer) or move the computed cells out of the store. Owner decides. | — |
| R7 | The page needs the internet for Bootstrap and fonts. | `public/index.html` | With no internet the page has no style and no modals. The server and the data still work. | When the shop has no internet. |

Older findings are in [`plan/progress.md`](../../plan/progress.md), "Found on the way".
