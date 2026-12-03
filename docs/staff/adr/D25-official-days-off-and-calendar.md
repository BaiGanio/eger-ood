# D25 — Official days off and the staff calendar

- **Status:** Accepted
- **Date:** 2026-11-15
- **Rule:** [`plan/specs.md`, section 2, row D25](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

Before this rule, the staff list of days off was empty until the staff typed each day (staff requests 13, chapter 08). A reminder on an official holiday has nobody to send it (D7). The public site has its own holiday file (D9), but the two apps share nothing at run time (D1). No API has all the moved days off; the law gives most of them. The government also declares one-time days off.

## Decision

The staff app computes the official days off from the law for any year from 2000 to 2099. The Nager.Date API adds the one-time days off: the app checks it at most once in 30 days, at start, on a page load, and on "Провери сега". This is not a timer job (D4). The staff add their own days off in a one-month calendar in "Настройки". After each change the customers load again, and a toast says how many reminders moved.

## Consequences

- `staff/lib/holidays.js`: `orthodoxEaster()`, `legalHolidays()` (fixed dates, Orthodox Easter, Labour Code art. 154 weekend rule), `officialHolidays()`, `officialDates()`. Pure functions.
- `staff/lib/holiday-check.js`: `CHECK_EVERY_DAYS = 30`, `checkIsDue()`, `yearsToCheck()` (this year and the next), `fetchYear()`, `runHolidayCheck()`, `checkHolidaysInBackground()`. Only the year and the country `BG` go out. After a failed check, the app waits one hour before it tries again.
- No internet: the law and the last good check stay.
- The store writes the result into the sheet "Официални празници" and the setting "Последна проверка на празниците" (`writeHolidayCheck()`).
- Routes: `GET /api/holidays?year=`, `POST /api/holidays/check`, `PUT /api/holidays` (`staff/app.js`).
- The calendar rules are in `staff/public/calendar.js` (`dayKind()`, `monthWeeks()`, `movedReminders()`). Grey = weekly day off, red = official holiday (always red), orange = added by the staff.
- Tests: `holidays.test.js`, `holiday-check.test.js`, `calendar.test.js` in `staff/test/`.
- Bad: the law rules are in two files: `staff/lib/holidays.js` and `tools/update-holidays.mjs`. `staff/test/holidays.test.js` compares them with `site/holidays.json`.
- Bad: the app cannot know a one-time day off before the API has it.

## History

- 2026-11-15: the first calendar showed 12 months. The owner said it was too big. Now it shows one month with ◀ ▶.

## Links

- Chapters: 08-dashboard-cleanup.md (git history) (staff requests 13), 10-staff-guide.md (git history) (task 7)
- Code: [staff/lib/holidays.js](../../../staff/lib/holidays.js), [staff/lib/holiday-check.js](../../../staff/lib/holiday-check.js), [staff/public/calendar.js](../../../staff/public/calendar.js), [staff/lib/store.js](../../../staff/lib/store.js)
- Related: [D01](./D01-one-repo-two-folders.md), [D04](./D04-no-automatic-sms.md), [D07](./D07-reminder-moves-earlier.md)
