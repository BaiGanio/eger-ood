# D33 — Each customer has a vehicle type

- **Status:** Accepted, changed by D37
- **Date:** 2026-11-22
- **Rule:** [`plan/specs.md`, section 2, row D33](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

A bus has an inspection every 6 months, not every year. The staff asked for a vehicle type (owner said yes, 2026-11-22). They also asked for a mark for a new car, whose first inspection comes later. The owner compared Bootstrap Icons with own drawings: Bootstrap Icons look alike and have no jeep. On 2026-12-03 the owner added truck and tractor; the old rule "no tractor" was for ЕГЕР only.

## Decision

Each customer has a vehicle type: "Лек автомобил" (default), "Джип", "Автобус", "Електромобил", "Камион", "Трактор". The time to the next inspection is a setting for each type (D37). A button "Нов" marks a new car. The icons are own side-view SVG stencils, one colour for each type. The Excel column "Вид" holds the type; empty = "Лек автомобил"; an unknown word is a bad row.

## Consequences

- `VEHICLE_TYPES`, `INSPECTION_MONTHS` (defaults), `DEFAULT_VEHICLE` in `staff/lib/reminders.js`. `VEHICLE_NAMES` in `staff/lib/store.js` gives the Excel words.
- Excel columns "Вид" and "Нов" ("Да", "Не" or empty) are optional. An old file gets them at the end.
- `checkCustomer()` in `staff/lib/validate.js` checks `vehicleType` and `isNew`.
- `addMonths()` in `staff/lib/dates.js` gives the last day of the month when the day is missing.
- The icons are `staff/public/icons/*.svg` (car, jeep, bus, electric, truck, tractor). The page uses each one as a mask. The colours live only in `staff/public/style.css` (`.vt-*`). "Нов" uses `bi-star`. No emoji.
- The form is wide (`modal-xl`), so the 6 types and "Нов" fit in one line.
- The generated test customers cover each type, "Нов" and calls (`staff/tools/make-test-data.js`).
- Open: O8 (time for an electric vehicle) and O9 (does the staff need "Джип").

## History

- 2026-11-22: four types (car, jeep, bus, electric), bus 6 months in the code, "Нов" with no effect. First Bootstrap Icons, then own SVG files after the compare.
- 2026-12-03: truck and tractor; the months are a setting; "Нов" = 36 months to the first inspection (D37).

## Links

- Chapters: 19-vehicle-type-and-call.md (git history), 21-inspection-times.md (git history)
- Code: [staff/lib/reminders.js](../../../staff/lib/reminders.js), [staff/lib/store.js](../../../staff/lib/store.js), [staff/lib/validate.js](../../../staff/lib/validate.js), [staff/public/icons/](../../../staff/public/icons/), [staff/public/style.css](../../../staff/public/style.css)
- Related: [D06](./D06-true-expiry-date.md), [D36](./D36-vehicle-filter.md), [D37](./D37-inspection-times-in-settings.md)
