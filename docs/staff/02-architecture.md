# 2. Architecture

## Style in one line

A **local, single-user client–server app**: a small Node server on `127.0.0.1` and one browser page. Inside the server: **functional core, imperative shell**. Pure functions hold the rules. A thin outer layer does the input and output (the Excel file, Twilio, the internet, the file manager).

## Why this style

| Need | Answer |
|---|---|
| The staff want their data in Excel (D5). | The server owns the file. `lib/store.js` is the only code that reads or writes it (repository pattern). |
| The Twilio keys must not reach the browser. | The server sends the SMS. The browser only asks. |
| No framework, no build step (D10). | The page is plain HTML and ES modules. Express serves them as they are. |
| Rules must be easy to test. | The rules are pure functions with no I/O (`lib/reminders.js`, `lib/validate.js`, `lib/dates.js`, `lib/holidays.js`, `public/card-lists.js`). |
| One PC, no admin, no Node installed. | caxa packs Node and the app into one file per OS (D32). |

## C4 level 1 — system context

```mermaid
flowchart LR
  staff(["Staff of the shop"])
  owner(["Owner / contributor"])
  app["ГТП Напомняне<br/>(staff app on the shop PC)"]
  excel[("клиенти.xlsx<br/>Excel file")]
  twilio["Twilio<br/>(SMS service)"]
  nager["Nager.Date API<br/>(one-time days off)"]
  phone(["Customer phone"])
  gh["GitHub<br/>(build and releases)"]

  staff -->|"uses in the browser"| app
  staff -->|"edits by hand in Excel"| excel
  app -->|"reads and writes"| excel
  app -->|"sends one SMS"| twilio
  twilio --> phone
  staff -.->|"or calls"| phone
  app -->|"year + country, max 1 time in 30 days"| nager
  owner -->|"push to master"| gh
  gh -->|"Release zip"| staff
```

## C4 level 2 — containers

```mermaid
flowchart TB
  subgraph pc["Shop PC"]
    browser["Browser page<br/>staff/public/index.html + scripts.js<br/>(ES modules, Bootstrap from CDN)"]
    server["Node server<br/>staff/server.js + app.js + lib/<br/>(Express, 127.0.0.1:3000–3010)"]
    subgraph data["Data folder: Documents/ГТП-Напомняне/"]
      xlsx[("клиенти.xlsx")]
      env["настройки.env<br/>(Twilio keys)"]
      pending["незаписани-sms.json<br/>(only after a failed save)"]
      backups["backups/<br/>(1 copy a day, 30 kept)"]
    end
  end
  cdn["cdn.jsdelivr.net<br/>Google Fonts"]
  twilio["Twilio API"]
  nager["date.nager.at"]

  browser -->|"JSON over HTTP /api/*"| server
  browser -->|"CSS, JS, fonts"| cdn
  server --> xlsx
  server --> pending
  server --> backups
  server -->|"reads at start"| env
  server -->|"HTTPS"| twilio
  server -->|"HTTPS"| nager
```

The component level (C4 level 3) is in [03-components.md](03-components.md).

## Layers of the server

The layers go one way (`plan/specs.md` section 4). A lower layer never imports a higher one. There are no import cycles.

```mermaid
flowchart TB
  start["Start: server.js"]
  routes["Routes: app.js"]
  services["Services with I/O: lib/sms.js, lib/holiday-check.js, lib/folder.js"]
  rules["Pure rules: lib/reminders.js, lib/validate.js, lib/holidays.js, lib/dates.js,<br/>public/sms-text.js (shared with the browser)"]
  infra["Infrastructure: lib/store.js (Excel), lib/paths.js, lib/port.js, lib/guard.js"]
  start --> routes
  routes --> services
  routes --> rules
  routes --> infra
  services --> rules
  services --> infra
  infra --> rules
```

- `server.js` only starts: key files, data file, port, browser.
- `app.js` has the routes (`createApp()`). No business rule. A test loads it with no open port.
- The store uses the pure rules too: it writes the computed columns (D31) with `withComputed()`.

## The browser page

- One page, two views: "Табло" (dashboard) and "Настройки" (settings). No URL routing.
- `scripts.js` is the entry module. It holds the state in module variables. It draws HTML with template text and `innerHTML`; all customer text goes through `escHtml()`.
- One click listener on `document` reads `data-action` and calls a function from the `ACTIONS` list. No inline `onclick` (CSP, [08-security.md](08-security.md)).
- Pure helper modules (`card-lists.js`, `pages.js`, `calendar.js`, `sms-text.js`) have no DOM. The tests import them in Node.
- The server computes the status. The browser only shows it and filters it.
- The help guide is a set of static pages in `public/help/` (D11).

## Principles that the code follows

1. **A value has one home.** Example: the SMS price is only in the Excel settings. `public.test.js` checks that no old price is in the page.
2. **Do not store what can be computed.** `status`, `nextServiceDate`, `nextReminderDate` are computed on each read. The Excel file shows a copy for the staff, and the app never reads that copy (D31).
3. **The staff can always edit the file by hand.** A bad row is a report, not a crash. Columns are found by header name.
4. **Fail safe for money and data.** The lock check is before the SMS send. A sent SMS is never lost (D30).
5. **No surprise actions.** No timer job, no automatic send (D4). A check of the holidays runs only on a page request.

## Main decisions

Each decision has an ADR in [adr/](adr/README.md). The ones that shape the architecture most:

| ADR | Decision |
|---|---|
| D1 | One repo, two apps, nothing shared at run time |
| D4 | No automatic SMS, no cron |
| D5 | One Excel file is the only data store |
| D10 | No framework, no build step |
| D25 | Holidays from the law in code, plus a check on the internet |
| D30 | A sent SMS is never lost |
| D31 | Computed columns in the file, written but never read |
| D32 | Build on GitHub, release by commit words |
| D35 | A product for many shops |
| D37 | Inspection times are settings with a start date |
