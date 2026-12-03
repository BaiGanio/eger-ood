# ЕГЕР ООД — progress

Update this file at the end of each work session. Rules: [`specs.md`](specs.md). Open work: [`to-do.md`](to-do.md). Staff app docs: [`docs/staff/`](../docs/staff/README.md).

Last update: 2026-12-03.

Done work is not kept here. Git history has the old chapter files and the old session log (before 2026-12-03).

## Where we are

**Now:** the staff app is built up to D38 (255 tests). All built work waits for the owner's checks in the browser, the Windows test and the help texts ([`to-do.md`](to-do.md) parts 1–4). The public site demo pages wait for real text and photos (part 5). The staff app has full docs and one ADR per decision (D38, chapter 22). **Next:** the owner's checks, then the Windows test. Order and reasons: [`docs/staff/roadmap.md`](../docs/staff/roadmap.md).

## Open chapters

Status: ⬜ not started · 🟨 in work / waits for the owner · ⏸ on hold

| Chapter | Status | Where |
|---|---|---|
| Staff app: built work of chapters 05, 07, 09, 15, 16, 17, 19, 20, 21 | 🟨 | Owner checks: [`to-do.md`](to-do.md) parts 1–3. Help texts: part 4. |
| 11 Land page, 13 Fuel page (public site) | 🟨 | Demo pages. Waits for real text and photos: [`to-do.md`](to-do.md) part 5. |
| 12 SEO (public site) | ⬜ | [`12-seo.md`](12-seo.md). The owners can start part A1 (Google Business Profile) now. |
| 18 SMS through SMSAPI.bg | ⏸ | [`18-smsapi.md`](18-smsapi.md). Only if a shop needs it (owner, 2026-11-18). |
| 22 Staff app docs and plan clean-up | 🟨 | 2026-12-03. `docs/staff/` (14 docs, 29 ADRs, manual tests), D38. `plan/` from 25 files to 5. Waits for the owner's read. |

## Later (not planned yet)

- Move the public site to Cloudflare with a dedicated domain.
- Automatic holiday update: a GitHub Action can run `tools/update-holidays.mjs` on a timer and commit `site/holidays.json`. It works with Cloudflare too, because Cloudflare publishes from the repo. Owner was not sure on 2026-11-13. Until a decision, the script runs by hand (D9).
- English version of the public site.
- More images on the public site (owner sends them).
- Extra staff pages after the talks with the staff.
- Bulk send. Automatic daily send. SMS delivery status in the app (ch18: SMSAPI has only a callback, no status request in the docs). Sender name "EGER" (ch18: SMSAPI can verify `EGER-OOD` or a company phone).

## Waiting for an answer

See [`specs.md`](specs.md) section 3.

- O7 (same plate): the owner asks the staff if two rows can have the same plate in real work. The code refuses a double plate until the answer. **This version must not go to the staff before the answer.**

## Found on the way

Write here what you see but must not fix in the present chapter. Weak points of the staff app code are in [`docs/staff/12-known-risks.md`](../docs/staff/12-known-risks.md).

- 2026-11-16 (D32, O7): a `feat:`/`fix:` commit in `staff/` is public at once. While O7 is open, the same-plate code is in `staff/`; the first such commit gives it to anyone who downloads.
- 2026-11-16 (D32): `staff/package.json` stays at version 1.0.0. The true version is only in the tag. The app does not show its version (roadmap).
- 2026-11-13: the old built file `ЕГЕР-Сервиз` (17 MB) stays in the git history. The repo is big.
- 2026-11-15: the law rules of the days off are in two files: `staff/lib/holidays.js` and `tools/update-holidays.mjs`. A change of the law must go into both. `test/holidays.test.js` compares the staff law days with `site/holidays.json` for 2026 and 2027.
- 2026-11-15: the weekly days off (Sunday, Monday) have no control in the dashboard. The staff change them in Excel, sheet "Настройки".
- 2026-11-14 (D17): `zemya.html` and `goriva.html` copy the navbar and footer of `index.html`. A change there must be made in all three files.
- 2026-11-13: the calendar script of the public site builds user text in JavaScript and uses inline `onclick`. Specs section 4 wants all visible text in the HTML. Fix it with the English version.
- 2026-12-03: the help pictures of "Настройки" (`template-2-long.png`, `template-3-save.png`, `days-off-*.png`, `file-1-folder.png`) show the old card order, "(USD)" and the old "Над 70 знака" warning. Make them again with `tools/guide-shots.mjs`.
- 2026-12-03: the SMS price is now in euro (label "Цена за 1 SMS (EUR)", "≈ €"). `DEFAULT_PRICE` (0.1466) is still the Twilio price in dollars.
- 2026-12-03 (ch22): D11 and the help say "10 tasks"; the guide has 11 (task 11 is "Упражнения").
- 2026-12-03 (ch22): `lib/holiday-check.js` and D25 say the check runs "when the app starts". The code runs it only at a page load (`GET /api/customers`, `GET /api/holidays`). Risk R5.
- 2026-12-03 (ch22): `lib/store.js` imports `lib/reminders.js`; specs section 4 says the store is the lower layer. Risk R10.
- 2026-12-03 (ch22): specs section 10 gives a commit example with no Conventional Commits word ("Fix date shift in dates.js"). CLAUDE.md and D32 need the word.

## Session log

| Date | What was done |
|---|---|
| 2026-12-03 | Chapter 22: staff app docs in `docs/staff/` (overview, architecture, components, data model, domain model, flows, API, security, build, tests, contributor guide, known risks, glossary, roadmap, manual tests) and 29 ADRs (D38). Plan clean-up: done chapters removed, open owner checks and site items merged into `to-do.md`, list A and B moved to `docs/staff/manual-tests.md`, `progress.md` cut to open work. |
