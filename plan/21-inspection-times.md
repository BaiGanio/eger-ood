# 21 — Inspection times in "Настройки", truck and tractor

Rule: `specs.md` D37 (and D33, section 5). Owner request, 2026-12-03: the law can change, so the staff set the months to the next inspection for each vehicle type, and the reminder days, with no new app version. Truck and tractor are new types (the old rule "no tractor" was for ЕГЕР only).

## The rule

- "Настройки" → card "Срок до следващ преглед": one row for each type (icon, name, months 1–60), and "Напомняне: N дни преди изтичането" (1–60). Button "Запази сроковете".
- Defaults: car 12, jeep 12, bus 6, electric 12, truck 12, tractor 12; reminder 7 days.
- Excel sheet "Настройки": rows "Месеца до следващ преглед: <вид>" and "Дни от напомнянето до изтичането". A hand edit counts; a bad value is a problem row, the default is used.
- A save changes the dates of all customers of the type at once. New customers, edits, the SMS check and the call check use the same values. SMS and call marks stay.
- Truck (purple) and tractor (olive brown): our SVG stencils, in the form, the filter, the table, the Excel column "Вид" ("Камион", "Трактор").

## Steps

- [x] `specs.md`: D33, D37, section 5, O8.
- [x] `lib/reminders.js`: `inspectionMonths`, `reminderDaysBefore`, settings in `nextServiceDate`, `nextReminderDate`, `withComputed`, `sendBlock`, `callBlock`.
- [x] `lib/store.js`: the setting rows (read, problem on a bad value, write, rows for an old file), the computed columns with the settings, "Камион", "Трактор".
- [x] `lib/validate.js`: `checkInspectionSettings`; truck and tractor are valid types.
- [x] `app.js`: `GET`/`PUT /api/inspection-settings`; the call check with the settings. `lib/sms.js`: the send check with the settings.
- [x] Dashboard: the card, truck and tractor in the form, the filter and the table. The form buttons wrap as one line.
- [x] `public/icons/truck.svg`, `public/icons/tractor.svg`, colours in `style.css`.
- [x] `tools/make-test-data.js`: truck and tractor in the 50 (with "Нов" and call), fixed c097 (truck), c098 (new tractor, call).
- [x] Tests (both time zones): rules, file, input check, server (new truck and tractor get the saved months; a save changes saved customers; an edit keeps them; bad values get 400).
- [x] Help screenshots made again.
- [ ] Help texts: `plan/to-do.md`.

## Owner checks

- [ ] "Настройки": the card shows 6 types and 7 days. Change "Автобус" to 12, save: a bus customer's "Следващ преглед" moves 6 months later.
- [ ] Type 0 or 61: a red message, nothing is saved.
- [ ] Add a truck and a tractor: the icons are right in the form, the table and the filter.
- [ ] Open the Excel file: sheet "Настройки" has the 7 new rows. Change a month there, reload: the dates follow.
- [ ] An old file (a copy of the real file): it loads with the defaults; after the first save it has the rows.

## Done when

- [x] No month and no reminder day is fixed in the code except as a default.
- [x] All places that compute a date use the same settings.
