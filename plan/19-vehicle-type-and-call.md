# 19 — Vehicle type and phone call

Rules: `specs.md` D33 (vehicle type) and D34 (phone call in place of SMS). Staff request, owner said yes (2026-11-22).

## The rule

- Vehicle type: "Лек автомобил" (default), "Джип" (open question O9), "Автобус", "Електромобил". No tractor. Bootstrap Icons only: no own drawings, no emoji.
- "Нов": an on / off button for a new car. No effect on the dates yet.
- The form is wide, with short rows and small buttons (owner, 2026-11-22).
- Bus: next inspection 6 months after the last one. Car, jeep and electric: 1 year (electric: open question O8).
- Way to tell the customer: "SMS" (default) or "Обаждане".
- "Очакващи SMS" is now "За известяване". An "Обаждане" customer has a phone icon and the button "Обадих се".
- A call counts like an SMS: one per cycle.
- Excel: new columns "Вид", "Нов", "Известяване", "Обаждане на" (grey). An old file gets them at the end.

## Steps

- [x] `specs.md`: D6, D33, D34, section 5.
- [x] `lib/dates.js`: `addMonths`.
- [x] `lib/reminders.js`: time by vehicle type, `calledAt`, `markCalled`, `callBlock`, `sendBlock` refuses an SMS to an "Обаждане" customer.
- [x] `lib/validate.js`: `vehicleType`, `contactBy`, `isNew`.
- [x] `lib/store.js`: the four columns (optional in an old file), the status name "Обадено".
- [x] `app.js`: `POST /api/customers/:id/called`.
- [x] Dashboard: icon buttons in the form, icon in the table, phone icon, "Обадих се", "За известяване".
- [x] Bootstrap Icons for the types (own SVG files removed, owner 2026-11-22).
- [x] Owner feedback (2026-11-22): wide form, small buttons, "Електромобил", "Нов"; then Bootstrap Icons; then big filled icons, one colour for each type, a round chip in the table (staff: icons hard to see).
- [x] `tools/make-test-data.js`: the 50 generated customers have the new data (bus, jeep, electric, "Нов", call, call marks), plus 4 fixed ones.
- [x] Tests, both time zones.
- [ ] Help pages and `staff/ИНСТРУКЦИЯ.md`: see `plan/to-do.md`.

## Later

- New car: first inspection 3 years after the purchase. The owner gives the exact rule. The "Нов" mark is ready for it.
- Electric: the time to the next inspection (O8).
- Jeep: does the staff need it (O9)?

## Owner checks

- [ ] Open "Добави клиент": the window is wide, the rows are short, the buttons are small.
- [ ] Add a customer with each vehicle type, one with "Нов". The coloured chip and the "Нов" badge in the table are right, and easy to see.
- [ ] A bus with the last inspection today: "Следващ преглед" is 6 months later.
- [ ] A customer with "Обаждане" on the reminder day: the card "За известяване" shows a phone icon and "Обадих се". A click asks yes / no. After "yes" the status is "Обадено".
- [ ] Open the Excel file: the columns "Вид", "Нов", "Известяване", "Обаждане на" are there. Type "Автобус" in "Вид" by hand, reload: the dates change.
- [ ] An old file (a copy of the real file): it loads, and after the first save it has the four new columns.

## Done when

- [x] A bus gets a 6-month cycle.
- [x] A call customer cannot get an SMS, and an SMS customer cannot get a call mark.
- [x] An old file with no new columns loads with the defaults.
