# 5. Domain model

The rules are in [`plan/specs.md`](../../plan/specs.md) section 5 and D6, D7, D21, D22, D26, D33, D34, D37. This page explains them with pictures. The code is `staff/lib/reminders.js` and `staff/public/card-lists.js`.

## The customer

The Excel file stores only what a person enters, and the two marks:

| Field | Meaning |
|---|---|
| `lastServiceDate` | Last inspection ("Последен преглед"). For a "Нов" vehicle: the first registration. |
| `vehicleType` | `car` (default), `jeep`, `bus`, `electric`, `truck`, `tractor` (D33) |
| `isNew` | "Нов": the first inspection is still to come (D37) |
| `contactBy` | `sms` (default) or `call` (D34) |
| `smsSentAt` | Day and time of the SMS of this cycle |
| `calledAt` | Day and time of the call of this cycle |

`withComputed()` adds on each read: `nextServiceDate`, `nextReminderDate`, `status`. Full field list: [04-data-model.md](04-data-model.md).

## The yearly cycle

One cycle = from one inspection to the next. In one cycle the customer gets **one** SMS or **one** call (D21).

- A new `lastServiceDate` starts a new cycle. `startNewCycle()` clears both marks. The staff type the date in the dashboard or in Excel. There is no "Прегледът мина" button (D26).
- A mark counts only if its day is **after** `lastServiceDate` (`inThisCycle()`). So a new date typed in Excel starts a new cycle with no other step.
- A new phone number in the dashboard clears the marks (`startNewSend()`): the SMS went to a wrong number.

## The dates

```mermaid
flowchart TB
  last["lastServiceDate"] --> rule{"isNew?"}
  rule -->|"yes"| mNew["months of rule 'Нов' (default 36)"]
  rule -->|"no"| mType["months of the vehicle type (default 12, bus 6)"]
  mNew --> pick["inspectionMonths(): the last rule that started on or before lastServiceDate (D37)"]
  mType --> pick
  pick --> next["nextServiceDate = lastServiceDate + months<br/>(no such day: last day of the month)"]
  next --> minus["minus reminder days (default 7)"]
  minus --> off{"day off?<br/>weekly days off, official holidays,<br/>staff days off"}
  off -->|"yes"| earlier["one day earlier"] --> off
  off -->|"no"| rem["nextReminderDate"]
```

- `nextServiceDate` is the true expiry date. It never moves (D6). The SMS shows it.
- `nextReminderDate` moves **earlier** to a work day (D7). Default days off: Sunday and Monday. Saturday is a work day.
- A new law is a rule with a start date. It counts only for inspections on that day or later. So saved dates do not move (D37).

## The status

`statusOf()` checks in this order. The first true line wins.

| Order | Status | Bulgarian | When |
|---|---|---|---|
| 1 | `overdue` | "Просрочен" | `nextServiceDate` is before today |
| 2 | `sent` | "Изпратен" / "Обадено" | an SMS or a call in this cycle |
| 3 | `due` | "За днес" | `nextReminderDate` is today or before |
| 4 | `pending` | "Очаква" | all other |

```mermaid
stateDiagram-v2
  [*] --> pending: new customer or new inspection date
  pending --> due: the reminder day comes
  pending --> sent: SMS or call in advance
  due --> sent: "Изпрати" or "Обадих се"
  due --> overdue: expiry date is past, no new date
  sent --> overdue: expiry date is past, no new date
  overdue --> pending: staff type the new inspection date
  sent --> pending: staff type the new inspection date
  due --> pending: staff type the new inspection date
```

- `overdue` wins over `sent`: the staff must see who did not come.
- On the expiry day the customer is not yet `overdue`.
- An `overdue` customer gets no SMS and no call (`EXPIRED`).

## Send and call checks

`sendBlock()` and `callBlock()` share one check (`cycleBlock()`):

| Code | Meaning | HTTP |
|---|---|---|
| `EXPIRED` | The expiry date is past | 409 |
| `ALREADY_SENT` | An SMS or a call in this cycle already | 409 |
| `CALL_ONLY` | The customer wants a call, not an SMS | 409 |
| `SMS_ONLY` | The customer wants an SMS, not a call | 409 |

The browser shows the "Изпрати" or "Обадих се" button only in the "За известяване" list. The server checks again: the browser is not trusted.

## The cards

The cards count with the period that is chosen for each card. A click shows the same customers in the table (D22). Code: `public/card-lists.js`, the `CARDS` table in `public/scripts.js`.

| Card | Key | Who is in it | Periods (days) | Default |
|---|---|---|---|---|
| "За известяване" | `send` | `due`, plus `pending` with `nextReminderDate` up to today + period | 0, 7, 10, 30 ahead | 0 |
| "Известени" | `sentin` | SMS or call on or after today − period, any status | 0, 7, 10, 30, 90, 180, 270, 365 back | 0 (today only) |
| "Очаквани за преглед" | `coming` | `sent` and `nextServiceDate` from today to today + period | 0, 7, 10, 30 ahead | 0 |
| "Просрочени" | `expired` | `overdue` and `nextServiceDate` on or after today − period | 7, 10, 30, 90, 180, 270, 365 back | 7 |

- The staff can tell a customer up to 30 days early: "За известяване" with "30 дни". Use it before a holiday or a closed week.
- "Известени" with "днес" shows only the customers told **today**. A customer told 50 days ago shows with "3 месеца".
- The status filter "Известени" (`sent`) shows every `sent` customer, with no period.

## Days off

| Source | Where | Who changes it |
|---|---|---|
| Weekly days off | Excel "Настройки", "Почивни дни от седмицата" | Excel only (default Sunday, Monday) |
| Official days off by the law | `lib/holidays.js` | The code (2000–2099) |
| One-time official days off | Nager.Date check, Excel sheet "Официални празници" | The app (D25) |
| Shop days off | Excel sheet "Почивни дни", calendar in "Настройки" | The staff |
