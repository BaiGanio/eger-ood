# D22 — Cards with a period, and their lists

- **Status:** Accepted, changed by D34 and D36
- **Date:** 2026-11-15
- **Rule:** [`plan/specs.md`, section 2, row D22](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

Before a holiday the staff send SMS in advance. They need to see who is due in the next days. The first dashboard had a card "За днес" and a card "Очакващи SMS" with the same number. The staff asked for more cards and periods (staff requests 4 to 12, chapter 08, 2026-11-15). A bug showed rows with no SMS in "Очаквани за преглед"; the first text of D22 was wrong there and was fixed.

## Decision

No card "За днес". Four cards have a period: the send list (now "За известяване"), the told list (now "Известени"), "Очаквани за преглед" and "Просрочени". The card count is the count for its period. A click on a card shows the same customers with a row of period buttons. Each list has its own columns and buttons. The card "Всички клиенти" shows all customers. The period lives until a reload.

## Consequences

- The rules are in `staff/public/card-lists.js`: `inSendList()`, `inSentList()`, `inComingList()`, `inOverdueList()`, and the periods `SEND_PERIODS`, `SENT_PERIODS`, `COMING_PERIODS`, `OVERDUE_PERIODS`.
- Tests: `staff/test/card-lists.test.js` and `staff/test/business-rules.test.js` (staff stories through the real engine).
- A period counts calendar days from today. "1 месец" = 30 days.
- The staff send only from the send list. Outside it, "Действия" has only edit and delete.
- "Очаквани за преглед" shows only customers with an SMS of this cycle, sorted by expiry date.
- Since D34: "Очакващи SMS" is "За известяване", "Изпратени SMS" is "Известени", and the column is "Известен на" (`notifiedAt()`).
- Since D36: the period buttons share one filter row with the search.
- Bad: "Известени" counts only the present cycle. The app keeps no SMS history, so "12 месеца" shows fewer SMS than went out.
- Bad: a customer overdue for more than 12 months shows in no "Просрочени" period. Only the status option "Просрочени (всички)" shows that customer.

## Links

- Chapters: 08-dashboard-cleanup.md (git history) (staff requests 4 to 12), 19-vehicle-type-and-call.md (git history)
- Code: [staff/public/card-lists.js](../../../staff/public/card-lists.js), [staff/public/scripts.js](../../../staff/public/scripts.js), [staff/test/card-lists.test.js](../../../staff/test/card-lists.test.js)
- Related: [D21](./D21-overdue-and-one-sms-per-cycle.md), [D24](./D24-table-pages-in-the-browser.md), [D34](./D34-phone-call-or-sms.md), [D36](./D36-vehicle-filter.md)
