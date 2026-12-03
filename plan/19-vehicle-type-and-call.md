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
- [x] `public/icons/`: car, jeep, bus, electric as stencils (holes for windows and wheels), painted in the type colour by `style.css`.
- [x] Owner feedback (2026-11-22): wide form, small buttons, "Електромобил", "Нов"; then a compare of Bootstrap Icons and our SVG: our side-view SVG files, one colour for each type, a new electric shape (owner).
- [x] `tools/make-test-data.js`: the 50 generated customers have the new data (bus, jeep, electric, "Нов", call, call marks), plus 4 fixed ones.
- [x] Tests, both time zones.
- [ ] Help pages and `staff/ИНСТРУКЦИЯ.md`: see `plan/to-do.md`.

## Owner feedback, 2026-12-03

- [x] "За известяване" and "Изпратени SMS" did not match: the second card also has calls. The card and list are now "Известени". An SMS row has an SMS bubble icon (status and "Известен на"), a call row a phone icon (D34).
- [x] Help texts and screenshots follow.
- [x] Vehicle filter over the table (D36): row "Вид:" with the 4 types and "Нов"; a click on the icon or the "Нов" mark in a row sets it too. `matchesVehicle` in `card-lists.js`, 1 test.
- [x] Owner feedback: the filter rows fill the width (search + status; type buttons; period buttons), the labels have one width.
- [x] Owner feedback: the status field only with "Всички клиенти"; no card options in it.
- [x] Owner feedback: two filter rows, not three: the period buttons of a card list sit in row 1, in place of the status field.
- [x] Owner feedback: the vehicle filter goes up, next to "Добави клиент", icons only (E1). One filter row over the table.
- [ ] Owner check: click "Автобус", then "Нов", then a jeep icon in a row; then a card with a type pressed.

## Later

- New car: first inspection 3 years after the purchase. The owner gives the exact rule. The "Нов" mark is ready for it.
- Electric: the time to the next inspection (O8).
- Jeep: does the staff need it (O9)?

## Owner checks

- [ ] Open "Добави клиент": the window is wide, the rows are short, the buttons are small.
- [ ] Add a customer with each vehicle type, one with "Нов". The coloured icon and the "Нов" badge in the table are right, and easy to see. The electric car does not look like the car.
- [ ] A bus with the last inspection today: "Следващ преглед" is 6 months later.
- [ ] A customer with "Обаждане" on the reminder day: the card "За известяване" shows a phone icon and "Обадих се". A click asks yes / no. After "yes" the status is "Обадено".
- [ ] Open the Excel file: the columns "Вид", "Нов", "Известяване", "Обаждане на" are there. Type "Автобус" in "Вид" by hand, reload: the dates change.
- [ ] An old file (a copy of the real file): it loads, and after the first save it has the four new columns.

## Done when

- [x] A bus gets a 6-month cycle.
- [x] A call customer cannot get an SMS, and an SMS customer cannot get a call mark.
- [x] An old file with no new columns loads with the defaults.
