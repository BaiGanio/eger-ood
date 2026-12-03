# D07 — A reminder moves earlier, off the days off

- **Status:** Accepted
- **Date:** 2026-11-13
- **Rule:** [`plan/specs.md`, section 2, row D7](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

The staff do not work on Sunday and Monday. Saturday is a work day (owner, 2026-11-13). The old code skipped only Sunday. A reminder on a day off has nobody to send it. A reminder that moves later comes too close to the expiry date. Chapter 05 and 06 were written before this rule; specs wins.

## Decision

A reminder never falls on a day off. It moves **earlier** to the nearest work day. Saturday is a work day.

```mermaid
flowchart TD
  start["Expiry date minus the reminder days"] --> off{"Day off?"}
  off -->|no| done["Reminder date"]
  off -->|yes| back["One day earlier"]
  back --> off
```

## Consequences

- `nextReminderDate()` in `staff/lib/reminders.js` calls `workDayOnOrBefore()` in `staff/lib/dates.js`. `isDayOff()` checks one day.
- Days off = the weekly days off + the official days off (D25) + the staff's own days. `daysOffNear()` also takes the year before, because a reminder in early January can move back into December.
- The weekly days off are a setting: Excel sheet "Настройки", row "Почивни дни от седмицата", default "неделя, понеделник" (`DEFAULT_WEEKLY_DAYS_OFF = [0, 1]` in `staff/lib/store.js`).
- The dashboard has no control for the weekly days off. The staff change them in Excel, or call for help (help task 7).
- `MAX_STEPS_BACK = 60` in `staff/lib/dates.js` stops an endless loop when a bad setting makes all days off.
- Examples: reminder on Sunday → Saturday. Reminder on Monday → Saturday. Saturday is a holiday too → Friday.
- The reminder days (default 7) are a setting since D37.
- The expiry date does not move (D6).

## Links

- Chapters: 06-reminder-logic.md (git history), 08-dashboard-cleanup.md (git history) (staff requests 13)
- Code: [staff/lib/dates.js](../../../staff/lib/dates.js), [staff/lib/reminders.js](../../../staff/lib/reminders.js), [staff/test/reminders.test.js](../../../staff/test/reminders.test.js)
- Specs: [section 5, date and reminder rules](../../../plan/specs.md#5-date-and-reminder-rules)
- Related: [D06](./D06-true-expiry-date.md), [D25](./D25-official-days-off-and-calendar.md), [D37](./D37-inspection-times-in-settings.md)
