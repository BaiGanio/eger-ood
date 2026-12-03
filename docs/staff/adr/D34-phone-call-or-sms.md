# D34 — SMS or a phone call

- **Status:** Accepted
- **Date:** 2026-11-22
- **Rule:** [`plan/specs.md`, section 2, row D34](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

Some customers want a phone call, not an SMS. The staff asked to mark this, and the owner said yes (2026-11-22). A call must count like an SMS, so that a customer does not get both. On 2026-12-03 the owner saw that the card "Изпратени SMS" also had calls, so the name did not fit.

## Decision

Each customer has a way to be told: "SMS" (default) or "Обаждане". The send list is "За известяване". An "Обаждане" customer has a phone icon and a button "Обадих се" in place of "Изпрати". The app asks yes / no, then saves the day and time in the column "Обаждане на". A call counts the same as an SMS for D21. The status is "Обадено". The told list is "Известени".

## Consequences

- `CONTACT_WAYS`, `DEFAULT_CONTACT`, `markCalled()`, `callBlock()` in `staff/lib/reminders.js`. `callBlock()` gives `SMS_ONLY`, `EXPIRED` or `ALREADY_SENT`. `sendBlock()` gives `CALL_ONLY` for a call customer.
- Route `POST /api/customers/:id/called` in `staff/app.js`. A refusal is 409 with a code.
- Excel: "Известяване" (empty = "SMS"; an unknown word is a bad row) and "Обаждане на" (grey, the app writes it). An old file gets the columns at the end.
- `statusName()` in `staff/lib/store.js` writes "Обадено". The word "Изпратен" and the Excel column "Статус" stay.
- `notifiedAt()` in `staff/public/card-lists.js` gives the SMS or the call time for "Известени" and its column "Известен на".
- Icons: `bi-chat-text` for an SMS row, a phone icon for a call row.
- A call mark has no wait file (D30). With the file open in Excel the mark is refused, and the staff click again after they close Excel.
- A new inspection date or a new phone clears the call mark too (`startNewCycle()`, `startNewSend()`).

## History

- 2026-11-22: "Очакващи SMS" became "За известяване".
- 2026-12-03: "Изпратени SMS" became "Известени"; the SMS icon came.

## Links

- Chapters: 19-vehicle-type-and-call.md (git history)
- Code: [staff/lib/reminders.js](../../../staff/lib/reminders.js), [staff/app.js](../../../staff/app.js), [staff/lib/store.js](../../../staff/lib/store.js), [staff/public/card-lists.js](../../../staff/public/card-lists.js)
- Related: [D21](./D21-overdue-and-one-sms-per-cycle.md), [D22](./D22-cards-with-periods.md), [D30](./D30-sent-sms-never-lost.md)
