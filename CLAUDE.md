# CLAUDE.md

## What this is

Two apps for ЕГЕР ООД, a family car service in Bulgaria. They share nothing at run time.

- **Public site** (`site/index.html`): static, Bulgarian, mobile first. GitHub Pages now, Cloudflare + domain later.
- **Staff app** (`staff/public/index.html` + `staff/server.js` + `staff/app.js`): local Node server on `127.0.0.1`. Staff keep customers and send ГТП (annual inspection) reminder SMS by hand through Twilio. Data goes to one Excel file (`exceljs`, only through `staff/lib/store.js`).

The staff app has full docs in `docs/staff/` (architecture, components, data model, flows, API, security, build, tests, contributor guide, known risks, glossary, roadmap) and one ADR per decision in `docs/staff/adr/` (D38). The routes are in `staff/app.js`; `staff/server.js` only starts the server.

## Read before any work

1. `plan/specs.md` — the rules. It wins over every other file.
2. `plan/progress.md` — where we are.
3. `plan/to-do.md` — all open work. A big new task gets its own chapter file `plan/NN-name.md`.
4. Staff app: `docs/staff/README.md`, then the doc for the part you change.

## Hard rules

- The repo is public. Never commit `.env`, Twilio keys, real customer data, an `.xlsx` data file, or the private notes (`dev-notes/`, `plan/01-dev-notes/`).
- Never use `toISOString()` to make a date. Use local date parts. (Sofia is UTC+2/+3. This bug exists today.)
- Staff days off: Sunday, Monday, holidays. A reminder moves earlier to a work day. Saturday is a work day.
- No automatic SMS. No cron.
- No framework. No build step. Plain HTML, CSS, JavaScript.
- Text for users is Bulgarian. Code and comments are English.
- Do only the work of the present chapter. Put other findings in `plan/progress.md`.
- **After any file or code change, end the reply with a commit message for that change.** The subject starts with a Conventional Commits word (`feat:`, `fix:`, `docs:`, `test:`, `chore:` …): in `staff/`, `feat:`/`fix:`/`perf:` make a public release (`plan/specs.md` D32). The owner reviews it, then decides on the commit. Never commit or push without the owner's word.

## After each session

- Remove done lines from `plan/to-do.md`. A chapter file that is done is deleted (git history keeps it).
- Update `plan/progress.md` (status table and session log). Keep only open work there.
- If a rule changed, update `plan/specs.md` first, then its ADR in `docs/staff/adr/` (D38).
- If routes, modules, Excel columns or flows changed, update the matching doc in `docs/staff/`.

## Commands

```
cd staff
npm install
npm start          # http://localhost:3000/  (staff dashboard)
```

The public site has no server. Open `site/index.html` in a browser.

No Twilio keys in `.env` = no SMS. The send is refused and the dashboard shows a banner. There is no simulated send. With keys, each send is a real, paid SMS: use your own phone number in the test data.

Tests (in `staff/`, both time zones must pass):

```
TZ=Europe/Sofia npm test
TZ=UTC npm test
```

Data: `Documents/ГТП-Напомняне/клиенти.xlsx` (old installs: `Documents/ЕГЕР-Сервиз/`, specs D35). The staff app is a product for many shops: no shop name in its code (D35). For development use `EGER_DATA_DIR=./data` and `npm run test-data`.
