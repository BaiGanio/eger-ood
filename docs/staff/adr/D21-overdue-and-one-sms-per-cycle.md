# D21 — "Просрочен" and one SMS for each cycle

- **Status:** Accepted, changed by D33, D34 and D37
- **Date:** 2026-11-15
- **Rule:** [`plan/specs.md`, section 2, row D21](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

The first model of chapter 06 said "overdue" = no SMS and the reminder date is past. It also had "Изпрати отново" with `force`. The staff then asked for other rules (staff requests 3, owner 2026-11-15). The staff must see each customer who did not come for the inspection. A second SMS costs money and annoys the customer. An SMS after the expiry date is no reminder.

## Decision

"Просрочен" means: the expiry date is past and no new inspection date is typed. One SMS for each cycle; no "Изпрати отново". No SMS to a "Просрочен" customer. A new phone number permits one more SMS. The staff type the date of the inspection; the app computes the next expiry date.

```mermaid
flowchart TD
  a{"Expiry date before today?"} -->|yes| o["overdue: Просрочен"]
  a -->|no| b{"SMS or call in this cycle?"}
  b -->|yes| s["sent: Изпратен or Обадено"]
  b -->|no| c{"Reminder date today or earlier?"}
  c -->|yes| d["due: За днес"]
  c -->|no| p["pending: Очаква"]
```

## Consequences

- `statusOf()` in `staff/lib/reminders.js` checks in this order: `overdue` → `sent` → `due` → `pending`. `overdue` wins over `sent`. On the expiry day itself the customer is not yet `overdue`.
- `sentInThisCycle()`: a mark counts only when its day is after `lastServiceDate`.
- `sendBlock()` gives `EXPIRED` or `ALREADY_SENT`. `sendReminder()` throws a `SendError` with that code, and the route answers 409. There is no `force`.
- Only a "За днес" or "Очаква" row has the "Изпрати" button.
- The edit route (`PUT /api/customers/:id`) calls `startNewSend()` when the phone changes. It clears `smsSentAt` and `calledAt`. A phone changed in Excel does not do this: the app cannot see the old number.
- A call counts the same as an SMS (D34, `callBlock()`).
- Bad: a customer who got no SMS before the expiry date gets none. The owner looks at this again after the first weeks of use.
- Bad: "Просрочен" rows never go away by themselves. The list can grow.
- Bad: an "Очаква" row can get its SMS months early; then no second SMS near the date.

## History

- 2026-11-14 (chapter 06): "overdue" = missed reminder; second SMS with `force`.
- 2026-11-15: this rule. The row said "the app adds one year".
- 2026-11-22: the time depends on the vehicle type (D33); a call counts as an SMS (D34).
- 2026-12-03: the months come from "Настройки" (D37).

## Links

- Chapters: 08-dashboard-cleanup.md (git history) (staff requests 3), 06-reminder-logic.md (git history)
- Code: [staff/lib/reminders.js](../../../staff/lib/reminders.js), [staff/lib/sms.js](../../../staff/lib/sms.js), [staff/app.js](../../../staff/app.js), [staff/test/business-rules.test.js](../../../staff/test/business-rules.test.js)
- Specs: [section 5, date and reminder rules](../../../plan/specs.md#5-date-and-reminder-rules)
- Related: [D06](./D06-true-expiry-date.md), [D26](./D26-new-date-starts-new-cycle.md), [D34](./D34-phone-call-or-sms.md), [D37](./D37-inspection-times-in-settings.md)
