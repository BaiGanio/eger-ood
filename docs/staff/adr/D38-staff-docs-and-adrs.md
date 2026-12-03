# D38 — Staff app docs and one ADR for each D-row

- **Status:** Accepted
- **Date:** 2026-12-03
- **Rule:** [`plan/specs.md`, section 2, row D38](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

The staff app has grown: many modules in `staff/lib/`, many routes in `staff/app.js`, 15 columns in the sheet "Клиенти", and settings rows. The rules are in `plan/specs.md` as one table of D-rows. The reason for each rule is spread over the chapter files and the session log in `plan/progress.md`. A new contributor must read all of them to know why the code is as it is. Chapter 22 writes the docs.

## Decision

The staff app has its own docs in `docs/staff/`: architecture, components, data model, flows, API, security, build, tests, contributor guide, known risks, glossary, roadmap. One ADR file in `docs/staff/adr/` for each D-row that touches the staff app. `plan/specs.md` stays the law: if an ADR and specs disagree, specs wins. A change to a D-row updates its ADR in the same session. A change to routes, modules, Excel columns or flows updates the matching doc in `docs/staff/`.

## Consequences

- Each staff D-row has a file `DNN-slug.md` in this folder. [README.md](./README.md) has the index and the template.
- Site-only rows (D3, D8, D9, D14–D18) have no ADR.
- A new decision goes into `plan/specs.md` first, then into its ADR, in the same session.
- A changed decision keeps the old text under "History", or the ADR is marked "Superseded".
- Bad: more files to keep right. A session that changes code must also check `docs/staff/`.
- The docs repeat facts from the code. If a doc and the code disagree, check specs and the code first.

## Links

- Chapters: [22-staff-docs.md](../../../plan/progress.md)
- Docs: [docs/staff/README.md](../README.md), [ADR index](./README.md)
- Related: [D11](./D11-staff-guide-in-the-app.md), [D13](./D13-commit-message-after-each-change.md)
