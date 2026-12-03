# Staff app docs — "ГТП Напомняне"

These docs explain how the staff app in [`staff/`](../../staff/) works, and why. They are for a new contributor. They describe the code as it is on 2026-12-03 (255 tests).

> **The law is [`plan/specs.md`](../../plan/specs.md).** These docs explain it. They do not replace it. If a doc and `specs.md` disagree, `specs.md` wins (D38). Then fix the doc.

## Read in this order

| # | File | Read it to know |
|---|---|---|
| 1 | [01-overview.md](01-overview.md) | What the app does, for whom, and its limits |
| 2 | [glossary.md](glossary.md) | The Bulgarian words of the screen and their names in the code |
| 3 | [02-architecture.md](02-architecture.md) | The architecture style, the layers, the context and container diagrams |
| 4 | [03-components.md](03-components.md) | Each module: its job, what it exports, what it imports |
| 5 | [05-domain-model.md](05-domain-model.md) | The yearly cycle, the dates, the status, the cards |
| 6 | [04-data-model.md](04-data-model.md) | The Excel file and the other files in the data folder |
| 7 | [06-runtime-flows.md](06-runtime-flows.md) | What happens at start, at a page load, at a send, at a save |
| 8 | [07-http-api.md](07-http-api.md) | Every route of the local server |
| 9 | [08-security.md](08-security.md) | How the local server keeps other web pages out |
| 10 | [09-build-and-release.md](09-build-and-release.md) | How GitHub builds the app and makes a release |
| 11 | [10-testing.md](10-testing.md) | Which test covers which module, and how to run them |
| 12 | [11-contributor-guide.md](11-contributor-guide.md) | Setup, rules, and checklists for the usual changes |
| 13 | [12-known-risks.md](12-known-risks.md) | Weak points found in the code that are not fixed yet |
| 14 | [roadmap.md](roadmap.md) | What comes now, next, and later |
| — | [manual-tests.md](manual-tests.md) | The tests by hand: staff practice (list A) and owner tests (list B) |
| 15 | [adr/README.md](adr/README.md) | One decision record (ADR) for each staff decision D1–D38 |

## Where the other knowledge is

| File | What it holds |
|---|---|
| [`plan/specs.md`](../../plan/specs.md) | The rules and the decisions (D-rows) and the open questions (O-rows). The law. |
| [`plan/progress.md`](../../plan/progress.md) | The status of each chapter, the session log, "Found on the way". |
| [`plan/to-do.md`](../../plan/to-do.md) | All open work: owner checks, Windows test, manual tests, help texts, public site. |
| `plan/NN-*.md` | A chapter that is not started or on hold (`12-seo.md`, `18-smsapi.md`). Done chapters are removed; git history has them. |
| [`staff/ИНСТРУКЦИЯ.md`](../../staff/ИНСТРУКЦИЯ.md) | Install and use, for the staff PC (Bulgarian). |
| `staff/public/help/` | The staff guide inside the app (Bulgarian, one page per task, D11). |
| [`CLAUDE.md`](../../CLAUDE.md) | The short work rules for an agent or a contributor. |

## Keep these docs true

- A new or changed D-row: change its ADR in the same session (D38).
- A new or changed route: change [07-http-api.md](07-http-api.md).
- A new module or a new import between modules: change [03-components.md](03-components.md).
- A new Excel column or setting: change [04-data-model.md](04-data-model.md).
- A new step in a flow: change [06-runtime-flows.md](06-runtime-flows.md).
- A risk that is fixed: remove it from [12-known-risks.md](12-known-risks.md).

Diagrams are Mermaid code inside the Markdown. GitHub shows them as pictures. You need no tool to change them.
