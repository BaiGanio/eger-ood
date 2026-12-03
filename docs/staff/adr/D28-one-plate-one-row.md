# D28 — One plate, one row

- **Status:** Under question (O7)
- **Date:** 2026-11-16
- **Rule:** [`plan/specs.md`, section 2, row D28](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

In chapter 10 (2026-11-15) the app accepted two customers with the same plate. The owner said: refuse it. Chapter 16 built the rule. On 2026-11-16 the owner was not sure: in real work a plate can move to a different car, or a car can get a new owner. The owner asks the staff (open question O7). Until the answer, the code stays as built, this version must not go to the staff, and there is no help text for this rule.

## Decision

One plate = one row. The app refuses a second customer with the same plate, in "Добави" and in edit, with the name of the customer who has it. In the Excel file the first row loads, and a later row with the same plate is a bad row. The same phone on two rows is allowed. The compare ignores spaces and small letters, and a Cyrillic letter counts as its Latin twin. The saved plate stays as typed.

## Consequences

- `plateKey()` and `samePlateCustomer()` in `staff/lib/validate.js`. `checkCustomer()` gets the saved customers.
- `POST /api/customers` and `PUT /api/customers/:id` answer 400 with the message "Вече има клиент с рег. номер …".
- `staff/lib/store.js` puts a second row with the same plate into `problems`: "рег. номер … вече е на ред N". The row stays in the file.
- Tests: `validate.test.js`, `server.test.js`, `store.test.js`.
- Bad: a real file can have two rows with one plate today. With this version the second row does not load. The owner must look at the real file first.
- Bad: a bad row is not in the compare. After the staff repair it, it can become the double.
- Risk: a `feat:` or `fix:` commit in `staff/` makes a public release (D32) with this rule while O7 is open.
- The possible answers to O7: keep the rule, change it to a warning with "save anyway", or remove it (16-same-plate.md (git history)).

## Links

- Chapters: 16-same-plate.md (git history), [to-do.md](../../../plan/to-do.md)
- Code: [staff/lib/validate.js](../../../staff/lib/validate.js), [staff/lib/store.js](../../../staff/lib/store.js), [staff/app.js](../../../staff/app.js)
- Specs: [section 3, open questions (O7)](../../../plan/specs.md#3-open-questions)
- Related: [D11](./D11-staff-guide-in-the-app.md), [D32](./D32-build-and-release-on-github.md)
