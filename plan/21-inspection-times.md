# 21 — Inspection times in "Настройки", truck and tractor

Rule: `specs.md` D37 (and D33, section 5). Owner request, 2026-12-03: the law can change, so the staff set the months to the next inspection for each vehicle type, and the reminder days, with no new app version. Truck and tractor are new types (the old rule "no tractor" was for ЕГЕР only).

## Owner feedback, 2026-12-03

- [x] A change must not move the saved dates: a new law counts for the inspections on its date or later. "Нов срок" with "за прегледи от" a date (D37).
- [x] "Нов (първи преглед)": 36 months from the first registration, for every type, with its own laws. When a "Нов" customer gets a new date, the app asks "first inspection?"; "yes" takes away "Нов".
- [x] The page shows the starting values at once (no empty fields, no error before the server answers).
- [x] The customer form is wider (`modal-xl`): the 6 types and "Нов" in one line.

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

- [ ] "Настройки": the card shows 6 types, "Нов" 36 and 7 days, also right after the start.
- [ ] "Автобус" → "Нов срок" 12 months from a date in the future, save: no date on the dashboard moves. Edit a bus with a new inspection date on or after that day: "Следващ преглед" is 12 months later.
- [ ] Add a new car ("Нов"): "Следващ преглед" is 3 years later. Edit it with a new date: the app asks "first inspection?"; "yes": "Нов" goes away and the next one is 12 months later.
- [ ] Type 0 or 61: a red message, nothing is saved.
- [ ] Add a truck and a tractor: the icons are right in the form, the table and the filter.
- [ ] Open the Excel file: sheet "Настройки" has the 8 new rows, and one row "… Автобус от ДД.ММ.ГГГГ" for the law.
- [ ] An old file (a copy of the real file): it loads with the defaults; after the first save it has the rows.

## Done when

- [x] No month and no reminder day is fixed in the code except as a default.
- [x] All places that compute a date use the same settings.
