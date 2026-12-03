# D06 — The SMS shows the true expiry date

- **Status:** Accepted, changed by D33 and D37
- **Date:** 2026-11-22
- **Rule:** [`plan/specs.md`, section 2, row D6](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

The old code moved `nextServiceDate` forward off a Sunday. The SMS says "ГТП изтича {{дата}}" (expires), so a moved date is a wrong date. The old code also used `toISOString()`, and the dates were one day early in Sofia time (bug 1 in chapter 06). The old "Изпрати" set `lastServiceDate = nextServiceDate`, as if the car passed an inspection that did not happen (bug 3). The owner answered the expiry-date question on 2026-11-13. On 2026-11-22 the row changed for the vehicle types of D33.

## Decision

The expiry date is the last inspection plus the time of the vehicle type. The app never moves this date, also not off a day off or a holiday. The SMS shows this date.

## Consequences

- `nextServiceDate()` in `staff/lib/reminders.js` adds the months with `addMonths()` and checks no day off.
- A month with no such day gives its last day: 29 Feb + 12 months = 28 Feb; 31 Aug + 6 months = 28 or 29 Feb (`addMonths()` in `staff/lib/dates.js`).
- Only the reminder date moves (D7).
- `fillTemplate()` in `staff/public/sms-text.js` fills `{{дата}}` from `nextServiceDate`.
- An SMS sent in advance before a holiday still has the right date.
- Since D37 the months come from the rules in "Настройки". A rule of a new law counts only for inspections on or after its start date, so a saved expiry date does not move.
- "Изпрати" sets only `smsSentAt` (`markSent()`). It never changes `lastServiceDate`.

## History

- 2026-11-13: last inspection + 1 year.
- 2026-11-22: the time of the vehicle type: 1 year, bus 6 months (D33).
- 2026-12-03: the months are a setting for each type, with a start date for a new law (D37).

## Links

- Chapters: 06-reminder-logic.md (git history), 19-vehicle-type-and-call.md (git history), 21-inspection-times.md (git history)
- Code: [staff/lib/reminders.js](../../../staff/lib/reminders.js), [staff/lib/dates.js](../../../staff/lib/dates.js), [staff/public/sms-text.js](../../../staff/public/sms-text.js), [staff/test/dates.test.js](../../../staff/test/dates.test.js)
- Specs: [section 5, date and reminder rules](../../../plan/specs.md#5-date-and-reminder-rules)
- Related: [D07](./D07-reminder-moves-earlier.md), [D33](./D33-vehicle-type.md), [D37](./D37-inspection-times-in-settings.md)
