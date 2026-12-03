# D37 — Inspection times in "Настройки"

- **Status:** Accepted
- **Date:** 2026-12-03
- **Rule:** [`plan/specs.md`, section 2, row D37](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

The law can change the time to the next inspection. Other shops can have other vehicles. The owner wants the staff to set the months with no new app version (2026-12-03). A change must not move the saved dates: "the law starts 01.01, inspections already set for 05.03 stay" (owner). A new car has its first inspection 36 months after the first registration.

## Decision

The card "Срок до следващ преглед" in "Настройки" has one row for each vehicle type and one for "Нов (първи преглед)": the months of the first rule (1–60). A new law is a rule with months and a start date ("за прегледи от"). It counts for the inspections on that day or later. Each inspection takes the last rule that started on or before its date. The reminder days (1–60, default 7) are a shop setting and count at once.

```mermaid
flowchart TD
  date["Inspection date"] --> rules["Rules of the type, or of Нов"]
  rules --> pick{"A rule with a start date on or before the inspection date?"}
  pick -->|yes| last["Months of the latest such rule"]
  pick -->|no| first["Months of the first rule"]
  last --> next["Next inspection = date + months"]
  first --> next
```

## Consequences

- `defaultInspectionRules()`, `inspectionMonths(type, date, settings)`, `reminderDaysBefore()`, `isMonths()` in `staff/lib/reminders.js`. `nextServiceDate()` uses the "Нов" rules when `isNew` is true.
- Defaults: car 12, jeep 12, bus 6, electric 12, truck 12, tractor 12, "Нов" 36; reminder 7 days.
- `checkInspectionSettings()` in `staff/lib/validate.js` checks a request (`RULES_MAX` rules for each type).
- Routes: `GET /api/inspection-settings` and `PUT /api/inspection-settings` in `staff/app.js`.
- Excel sheet "Настройки": rows `Месеца до следващ преглед: <вид>`, `Месеца до следващ преглед: <вид> от ДД.ММ.ГГГГ`, `Дни от напомнянето до изтичането`. A hand edit counts. A bad row is a problem with `usesDefault` and is not used. An old file uses the defaults and gets the rows at the next save.
- New customers, edits, the SMS check (`sendBlock()`) and the call check (`callBlock()`) use the same rules. SMS and call marks stay.
- For a "Нов" customer with a new date, the page asks if it was the first inspection. "Да" takes away "Нов" (`saveCustomer()` in `staff/public/scripts.js`).
- The page shows the defaults at once, before the server answers.
- Bad: a change of the first rule's number is a typo fix. It moves the dates of all inspections under that rule.

## Links

- Chapters: 21-inspection-times.md (git history)
- Code: [staff/lib/reminders.js](../../../staff/lib/reminders.js), [staff/lib/validate.js](../../../staff/lib/validate.js), [staff/lib/store.js](../../../staff/lib/store.js), [staff/app.js](../../../staff/app.js)
- Specs: [section 5, date and reminder rules](../../../plan/specs.md#5-date-and-reminder-rules)
- Related: [D06](./D06-true-expiry-date.md), [D07](./D07-reminder-moves-earlier.md), [D26](./D26-new-date-starts-new-cycle.md), [D33](./D33-vehicle-type.md)
