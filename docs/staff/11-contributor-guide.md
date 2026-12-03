# 11. Contributor guide

Read first: [`CLAUDE.md`](../../CLAUDE.md), [`plan/specs.md`](../../plan/specs.md), [`plan/progress.md`](../../plan/progress.md).

## Setup

You need Node.js 20 or newer (the LTS of nodejs.org).

```bash
cd staff
npm install
EGER_DATA_DIR=./data npm run test-data   # invented customers
EGER_DATA_DIR=./data npm start           # http://localhost:3000/
```

- `staff/data/` is git-ignored. Never use the real Documents folder for development.
- No Twilio keys = no SMS. The send is refused and a banner shows. There is no fake send.
- For a real send: copy `staff/.env.example` to `staff/.env` and fill in the keys. Each send is a real, paid SMS. Use your own phone in the test data and short English words.

## How the work is organised

- One chapter = one work session. The chapter file is `plan/NN-name.md`. Do only the work of that chapter.
- All work is on `master`. No branches.
- Things you see but must not fix now go to `plan/progress.md` → "Found on the way".
- After the work: tick the chapter checklist, update `plan/progress.md` (status table and session log).
- A rule changes: change `plan/specs.md` first, then its ADR (D38), then the code.
- Give a commit message after each change. The owner reviews and commits. Never commit or push without the owner's word.

## Commit words decide the release

| Change | Word | Release? |
|---|---|---|
| New feature in `staff/` | `feat:` | Yes, minor, public at once |
| Bug fix in `staff/` | `fix:` | Yes, patch, public at once |
| Speed in `staff/` | `perf:` | Yes, patch |
| Docs, plan, tests, tools | `docs:`, `test:`, `chore:` | No |

Details: [09-build-and-release.md](09-build-and-release.md).

## Code rules (short)

Full list: `plan/specs.md` sections 4–9.

- **Dates are `YYYY-MM-DD` text.** Make them from local parts (`localDateText()` in `lib/dates.js`). **Never** `toISOString()` for a date. Excel cells use UTC parts, and only `lib/dates.js` does that.
- Only `lib/store.js` touches the Excel file.
- A rule = a pure function + a test.
- Routes stay thin. No business rule in `app.js`.
- Browser: no inline script or `onclick`; add a `data-action` and a function in `ACTIONS`. No `confirm`/`alert`/`prompt`; use `ask()`. Customer text goes through `escHtml()`.
- Text for the staff in Bulgarian. Code, comments and docs in English. A comment says why.
- No framework, no build step. No new dependency without a reason in the commit message.
- No shop name in the code (D35).
- Icons: vehicle types use the SVG stencils in `public/icons/`; all other icons are Bootstrap Icons. No emoji.
- No automatic SMS, no cron (D4).

## Checklists

### Add a customer field

1. `plan/specs.md`: the rule (new D-row or a change), then the ADR.
2. `lib/store.js`: a line in `CUSTOMER_COLUMNS` (`optional: true` so old files still load); read and write of the cell; the Excel words if it is a choice.
3. `lib/validate.js`: the field in `checkCustomer()` (whitelist, limits).
4. `lib/reminders.js`: only if the field changes a date or the status.
5. `public/index.html` and `public/scripts.js`: the form, the table, `saveCustomer()`.
6. `tools/make-test-data.js`: the field in the generated test customers.
7. Tests: store round trip, validate, server route.
8. `plan/to-do.md`: the help pages that must show it.
9. Docs: [04-data-model.md](04-data-model.md), [glossary.md](glossary.md).

### Add a route

1. The route in `app.js`, wrapped in `route()`. The checks in `lib/validate.js`.
2. A write: send `Content-Type: application/json` (the guard refuses others).
3. Errors: throw `StoreError` or `SendError` with a code, or reply 400 with a Bulgarian `error`.
4. A test in `test/server.test.js`.
5. The browser call through `api()` in `scripts.js`.
6. Docs: [07-http-api.md](07-http-api.md), [06-runtime-flows.md](06-runtime-flows.md) if it is a new flow.

### Add a setting

1. A key in `SETTING_KEYS` (`lib/store.js`), with a default for a new file and for an old file.
2. A bad value in Excel: a problem with `usesDefault`, never a crash.
3. A check in `lib/validate.js`, a route, a card in "Настройки".
4. Docs: [04-data-model.md](04-data-model.md).

### Change a date or status rule

1. `plan/specs.md` section 5 and the D-row, then the ADR.
2. `lib/reminders.js` (pure). Tests in `reminders.test.js` and `business-rules.test.js`.
3. Run the tests in both time zones.
4. Docs: [05-domain-model.md](05-domain-model.md).

## Before you hand over

- `TZ=Europe/Sofia npm test` and `TZ=UTC npm test` pass.
- No secret, no `.env`, no `.xlsx`, no real customer data in the diff (the repo is public, D2).
- Nothing from `dev-notes/` or `plan/01-dev-notes/` (private).
- The docs in `docs/staff/` match the code (D38).
- The chapter checklist and `plan/progress.md` are up to date.
- A commit message with the right word.
