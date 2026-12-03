# D36 — Vehicle filter over the table

- **Status:** Accepted
- **Date:** 2026-12-03
- **Rule:** [`plan/specs.md`, section 2, row D36](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

With six vehicle types and "Нов", the staff want to see one type at a time (owner, 2026-12-03). The owner compared four forms: a filter row, the table head, a tag, and a drop-down. The filter moved several times the same day, until it sat next to "Добави клиент".

## Decision

The table has a vehicle filter: one icon button for each type, and "Нов", next to "Добави клиент". One type at a time; a second click shows all types. "Нов" is on / off. A click on the icon or the "Нов" mark in a row sets the same filter. The filter works with the search, the status filter and the cards. The card numbers do not change. The filter is not saved. One filter row over the table holds the search and the status field, or the period buttons of a card list.

## Consequences

- `matchesVehicle(customer, type, onlyNew)` in `staff/public/card-lists.js`. A customer with no type is a car.
- Test: `staff/test/card-lists.test.js`.
- The filter state lives in the page only. A reload shows all types.
- The cards count all customers (D22, D24).
- The status field shows only with "Всички клиенти". In a card list the period buttons take its place.
- A pressed button has the colour of its type (`.vt-*` in `staff/public/style.css`).

## History

- 2026-12-03: a row "Вид:" under the filters; then rows that fill the width; then two rows; then the icons moved up next to "Добави клиент" (E1).

## Links

- Chapters: 19-vehicle-type-and-call.md (git history)
- Code: [staff/public/card-lists.js](../../../staff/public/card-lists.js), [staff/public/scripts.js](../../../staff/public/scripts.js), [staff/public/style.css](../../../staff/public/style.css)
- Related: [D22](./D22-cards-with-periods.md), [D24](./D24-table-pages-in-the-browser.md), [D33](./D33-vehicle-type.md)
