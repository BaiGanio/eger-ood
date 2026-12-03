# Architecture Decision Records — staff app

An Architecture Decision Record (ADR) is a short file about one decision: why it came up, what was decided, and what it causes.
Here, each ADR explains one D-row of [`plan/specs.md`](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner), section 2, that touches the staff app.

## Specs wins

[`plan/specs.md`](../../../plan/specs.md) is the law. An ADR explains a rule and links to it. It does not make a rule. If an ADR and specs disagree, specs wins, and the ADR must be corrected (D38).

## How to add or change an ADR

1. Write the new or changed D-row in `plan/specs.md` first. The owner decides it.
2. In the same session, add or change the ADR in this folder.
3. A new ADR: copy the template below. Name the file `DNN-short-slug.md` (two-digit number, kebab case). Add a row to the index.
4. A changed decision: change "Decision" and "Consequences". Keep the old text under "History", with the date. Set the status to "Accepted, changed by DNN" when a later D-row changed it.
5. A decision that is no longer valid: set the status to "Superseded by DNN". Do not delete the file.
6. A D-row under an open question: status "Under question (ON)".
7. Name files and functions (`staff/lib/store.js`, `readData()`), never line numbers.
8. Give the commit message to the owner (D13). A `docs:` commit makes no release (D32).

## Template

```markdown
# DNN — Title

- **Status:** Accepted
- **Date:** YYYY-MM-DD (from specs)
- **Rule:** [`plan/specs.md`, section 2, row DN](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

Why the question came up. 3 to 8 short sentences. Use the chapter file and specs.

## Decision

The D-row in short, in your own words.

## Consequences

Good, bad, and what it forces in the code. Name the modules and functions.

## History

Only when the decision changed: the old text and its date.

## Links

The chapter files in `plan/`, the code paths, the related ADRs.
```

## Index

| ADR | Title | Status | Date |
|---|---|---|---|
| [D01](./D01-one-repo-two-folders.md) | One repo, two folders | Accepted | 2026-11-13 |
| [D02](./D02-public-repo-no-secrets.md) | Public repo, no secrets and no real data | Accepted | 2026-11-13 |
| [D04](./D04-no-automatic-sms.md) | No automatic SMS, no cron | Accepted | 2026-11-13 |
| [D05](./D05-excel-only-data-store.md) | One Excel file is the only data store | Accepted | 2026-11-13 |
| [D06](./D06-true-expiry-date.md) | The SMS shows the true expiry date | Accepted, changed by D33 and D37 | 2026-11-22 |
| [D07](./D07-reminder-moves-earlier.md) | A reminder moves earlier, off the days off | Accepted | 2026-11-13 |
| [D10](./D10-no-framework-no-build-step.md) | No framework and no build step | Accepted | 2026-11-13 |
| [D11](./D11-staff-guide-in-the-app.md) | The staff guide is part of the staff app | Accepted | 2026-11-15 |
| [D13](./D13-commit-message-after-each-change.md) | A commit message after each change; the owner commits | Accepted | 2026-11-13 |
| [D19](./D19-no-deactivate-function.md) | No "Деактивирай" function | Accepted | 2026-11-15 |
| [D20](./D20-one-customer-table.md) | One customer table | Accepted | 2026-11-15 |
| [D21](./D21-overdue-and-one-sms-per-cycle.md) | "Просрочен" and one SMS for each cycle | Accepted, changed by D33, D34 and D37 | 2026-11-15 |
| [D22](./D22-cards-with-periods.md) | Cards with a period, and their lists | Accepted, changed by D34 and D36 | 2026-11-15 |
| [D23](./D23-banners-can-close.md) | Each banner has a close button | Accepted | 2026-11-15 |
| [D24](./D24-table-pages-in-the-browser.md) | The table shows one page of rows | Accepted | 2026-11-15 |
| [D25](./D25-official-days-off-and-calendar.md) | Official days off and the staff calendar | Accepted | 2026-11-15 |
| [D26](./D26-new-date-starts-new-cycle.md) | No "Прегледът мина" button: a new date starts the next cycle | Accepted | 2026-11-15 |
| [D27](./D27-daily-backup-only.md) | Backup: the daily copy only | Accepted | 2026-11-15 |
| [D28](./D28-one-plate-one-row.md) | One plate, one row | Under question (O7) | 2026-11-16 |
| [D29](./D29-open-data-folder.md) | "Отвори папката" in "Настройки" | Accepted | 2026-11-16 |
| [D30](./D30-sent-sms-never-lost.md) | A sent SMS is never lost | Accepted | 2026-11-16 |
| [D31](./D31-computed-columns-in-excel.md) | Three computed columns in the Excel file | Accepted | 2026-11-16 |
| [D32](./D32-build-and-release-on-github.md) | Build and release on GitHub by the commit words | Accepted, changed by D35 | 2026-11-16 |
| [D33](./D33-vehicle-type.md) | Each customer has a vehicle type | Accepted, changed by D37 | 2026-11-22 |
| [D34](./D34-phone-call-or-sms.md) | SMS or a phone call | Accepted | 2026-11-22 |
| [D35](./D35-product-name-and-shop-name.md) | Product name "ГТП Напомняне" and the shop name | Accepted | 2026-12-03 |
| [D36](./D36-vehicle-filter.md) | Vehicle filter over the table | Accepted | 2026-12-03 |
| [D37](./D37-inspection-times-in-settings.md) | Inspection times in "Настройки" | Accepted | 2026-12-03 |
| [D38](./D38-staff-docs-and-adrs.md) | Staff app docs and one ADR for each D-row | Accepted | 2026-12-03 |

Site only, no ADR: D3, D8, D9, D14–D18.

D12 is not used in `plan/specs.md`.
