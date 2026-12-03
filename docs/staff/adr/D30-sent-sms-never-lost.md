# D30 — A sent SMS is never lost

- **Status:** Accepted
- **Date:** 2026-11-16
- **Rule:** [`plan/specs.md`, section 2, row D30](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

The app checks the Excel lock before a send (specs section 7). But Excel can open the file in the second after the send. Then the save fails. Before this rule, the page said "SMS е изпратен, но не е записан", and the row still had "Изпрати". A second paid SMS was possible ([progress.md](../../../plan/progress.md), chapter 10; step B3.10 in chapter 15 was **KNOWN**).

## Decision

After a send, the app tries the save 4 times, 1 second apart. If the file is still busy, the send waits in `незаписани-sms.json` in the data folder. Each read puts the mark on the customer. The first read with a free file writes the mark into Excel and removes the small file. The staff do nothing. Only if the small file cannot be written does the old message show.

```mermaid
flowchart TD
  lock{"File free before the send?"} -->|no| refuse["Refuse: close Excel"]
  lock -->|yes| send["Send through Twilio"]
  send --> save{"Save in 4 tries?"}
  save -->|yes| ok["Row shows Изпратен"]
  save -->|no| wait["Write незаписани-sms.json"]
  wait --> later["Next read puts the mark on the row"]
```

## Consequences

- `sendReminder()` in `staff/lib/sms.js`: `assertWritable()` before the send; `saveWithRetry()` after it (`SAVE_TRIES = 4`, `retryDelayMs` 1000).
- On a failed save: `addPendingSend(id, sentAt)` in `staff/lib/store.js` writes the small file (`pendingSendsFile()` in `staff/lib/paths.js`).
- `readData()` calls `applyPendingSends()`. The store is the only code that reads and writes the small file.
- The answer has `savedLater: true`. The page shows a yellow toast ("затворете Excel").
- `NOT_SAVED` shows only if the small file cannot be written.
- A call mark has no wait file (D34). With the file open, the call mark is refused.
- Bad: a send can take up to 3 seconds more when Excel has the file.
- Bad: if the staff delete the small file while Excel has the data file, the mark is lost.
- A restore of an old copy keeps the mark: the small file puts it back. This is right, because the SMS went out.

## Links

- Chapters: 06-reminder-logic.md (git history), 10-staff-guide.md (git history), 15-manual-tests.md (git history)
- Code: [staff/lib/sms.js](../../../staff/lib/sms.js), [staff/lib/store.js](../../../staff/lib/store.js), [staff/lib/paths.js](../../../staff/lib/paths.js), [staff/test/sms.test.js](../../../staff/test/sms.test.js)
- Specs: [section 7, data safety rules](../../../plan/specs.md#7-data-safety-rules-excel)
- Related: [D04](./D04-no-automatic-sms.md), [D05](./D05-excel-only-data-store.md), [D34](./D34-phone-call-or-sms.md)
