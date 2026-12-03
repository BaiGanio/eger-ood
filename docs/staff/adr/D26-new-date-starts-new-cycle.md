# D26 — No "Прегледът мина" button: a new date starts the next cycle

- **Status:** Accepted
- **Date:** 2026-11-15
- **Rule:** [`plan/specs.md`, section 2, row D26](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

Chapter 06 planned a button "Прегледът мина". The staff would give the inspection date, and the app would start the next cycle. In the session the owner said that a change of the last inspection date is enough (dashboard pencil or Excel). The logic was built (`startNewCycle()`); the button was not. The owner made this final on 2026-11-15.

## Decision

There is no "Прегледът мина" button. For a customer who passed the inspection, the staff type the new date in "Последен преглед" (pencil or Excel). The app then computes the next expiry date, clears the SMS mark, and the status is "Очаква". A customer who did not come stays "Просрочен".

## Consequences

- `PUT /api/customers/:id` in `staff/app.js` calls `startNewCycle()` when `lastServiceDate` changes. It clears `smsSentAt` and `calledAt`.
- A date typed in Excel needs no other step: `sentInThisCycle()` ignores a mark from the inspection day or before it.
- A request cannot set an inspection date in the future (`checkCustomer()` in `staff/lib/validate.js`).
- For a "Нов" customer with a new date, the page asks if it was the first inspection (D37). "Да" takes away "Нов" (`saveCustomer()` in `staff/public/scripts.js`).
- Help task 4, `help/passed.html`, shows the steps.
- Bad: any change of the date in the dashboard clears the mark, also a typo fix.

## Links

- Chapters: 06-reminder-logic.md (git history), 08-dashboard-cleanup.md (git history), 10-staff-guide.md (git history)
- Code: [staff/lib/reminders.js](../../../staff/lib/reminders.js), [staff/app.js](../../../staff/app.js), [staff/test/server.test.js](../../../staff/test/server.test.js)
- Related: [D21](./D21-overdue-and-one-sms-per-cycle.md), [D37](./D37-inspection-times-in-settings.md)
