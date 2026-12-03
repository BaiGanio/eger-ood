# ЕГЕР ООД — specs and rules

This file is the law for development. If a chapter file and this file disagree, this file wins. Change this file first, then the code.

Last update: 2026-12-03 (D35: product name and shop name; D36: vehicle filter; D37: inspection times in "Настройки", truck and tractor; D38: staff app docs and ADRs).

## 1. The product

ЕГЕР ООД is a family car service with more than 30 years of work. The repo holds two apps. They share nothing at run time.

| | Public site | Staff app |
|---|---|---|
| Folder | `site/` | `staff/` |
| Users | Customers, on the internet, mostly on phones | Staff, on one Windows PC |
| Job | Show what the company does, when it is open, how to call | Keep customers and cars. Show who needs a ГТП reminder. Send the SMS by hand. |
| Server | None. Static files. | Local Node server on `127.0.0.1` |
| Data | `site/holidays.json` only | One Excel file, `клиенти.xlsx` |
| Language | Bulgarian now. English later. | Bulgarian |

## 2. Decisions (do not reopen without the owner)

| # | Decision | Date |
|---|---|---|
| D1 | One repo, two folders: `site/` and `staff/`. | 2026-11-13 |
| D2 | The repo is **public**. No secret and no real customer data goes into git, ever. Private notes (`dev-notes/`, `plan/01-dev-notes/`) are git-ignored. | 2026-11-13 |
| D3 | The public site runs on **GitHub Pages** until the official domain exists. Then it moves to Cloudflare with that domain. All paths stay relative so both hosts work. | 2026-11-13 |
| D4 | No automatic SMS. Staff send each SMS by hand. No cron. | 2026-11-13 |
| D5 | One Excel file is the only data store. Staff can edit it by hand. | 2026-11-13 |
| D6 | The SMS shows the **true expiry date**: last inspection + the time of the vehicle type (D33: 1 year, bus 6 months). This date never moves. | 2026-11-22 |
| D7 | Staff do not work on **Sunday and Monday**. Saturday is a work day. A reminder never shows on a day off. It moves **earlier**. See section 5. | 2026-11-13 |
| D13 | After every file change the agent gives a commit message. The owner reviews and decides on the commit. | 2026-11-13 |
| D8 | The contact details that are visible on the public site are correct: `0887979373`, `031514709`, `eger@b-trust.org`. Links must match them. | 2026-11-13 |
| D9 | Holidays for the public site are made by a script **one time per year**. The script joins two sources: the law (fixed dates, Orthodox Easter, the weekend rule of Labour Code art. 154) and the Nager.Date API (one-time days off). It saves them to `site/holidays.json`. The site reads only that file. | 2026-11-13 |
| D10 | No framework and no build step. Plain HTML, CSS, JavaScript. Bootstrap from the CDN. | 2026-11-13 |
| D11 | The staff guide is part of the staff app, in Bulgarian, with screenshots on fake data. Each click is one step. One page per task (`staff/public/help/*.html`); `staff/public/help/index.html` is the contents list. "Помощ" in the sidebar opens a list of the tasks; a task opens in the same tab; with the sidebar closed, "Помощ" opens the contents list. The task list has one home, `staff/public/help/js/tasks.js` (owner, 2026-11-15). Staff print a task or save it as PDF from the browser. No separate PDF, no paper cheat sheet, no video. | 2026-11-15 |
| D14 | The agricultural land work gets its own page, `site/zemya.html`, with a link from the main page. Not a section on the main page. | 2026-11-14 |
| D15 | The map on the public site is a visible map: Leaflet (cdnjs) + OpenStreetMap tiles. No cookies, no API key. Two buttons under it open Google Maps ("Отвори в Google Maps", "Упътване"). No Google embed, because it sets cookies (section 4). | 2026-11-14 |
| D16 | Wholesale fuels and lubricants get their own page, `site/goriva.html`, like D14. | 2026-11-14 |
| D18 | The public site has one style file, `site/css/site.css`, and one script file, `site/js/site.js` (home page). Bootstrap stays as the base (D10). The font is Sofia Sans (open licence), kept in `site/fonts/`, not loaded from a font service. Colours come from the station and the logo; each inner page changes one accent colour. The navbar and the footer are the same block on every page. | 2026-11-14 |
| D19 | The staff app has no "Активирай" / "Деактивирай" function and no status "Деактивиран". The staff do not use it. The app ignores the old Excel column "Активен" and does not delete it. A new file does not have it. | 2026-11-15 |
| D21 | "Просрочен" means: the expiry date is past and no new inspection date is typed. It does not mean a missed reminder. One SMS for each yearly cycle: no "Изпрати отново". No SMS to a "Просрочен" customer. A new phone number permits one more SMS. The staff type the date of the inspection; the app adds one year (D6 stays). | 2026-11-15 |
| D20 | The dashboard has one customer table. The settings page has no second table. "Изтрий" is in the main table. | 2026-11-15 |
| D22 | No card "За днес". The cards "Очакващи SMS", "Изпратени SMS", "Очаквани за преглед" and "Просрочени" each have a period; the card count is the count for that period (the period shows under the count), and a click on the card shows the same customers with a row of period buttons. "Очакващи SMS": the "За днес" rows, plus the "Очаква" rows with a reminder date up to 0 (default) / 7 / 10 / 30 days after today, so the staff can send in advance before a holiday. "Изпратени SMS": the rows with an SMS of this cycle sent in the last 0 (today, default) / 7 / 10 / 30 / 90 / 180 / 270 / 365 days, any status. "Очаквани за преглед": the "Изпратен" rows (SMS of this cycle sent) whose expiry date is from today to 0 (default) / 7 / 10 / 30 days after today; a row with no SMS is not in it, because the customer did not hear from us (staff, 2026-11-15). Sorted by expiry date. This list has no "Напомняне" and no "Действия" column. The "Изпратени SMS" list has no "Действия" column, and shows "Изпратен SMS" (day and time of the send, from `smsSentAt`) in place of "Напомняне", newest on top: before a holiday the staff send in advance, so the two days differ. The "Просрочени" card list has the same columns ("—" when no SMS went out), in the usual order. The status option "Просрочени" keeps all columns. In the "Очакващи SMS" card list, "Действия" has only the "Изпрати" button (no edit, no delete). "Просрочени": the rows whose expiry date is in the last 7 (default) / 10 / 30 / 90 / 180 / 270 / 365 days. A month = 30 days. The status options "Просрочени" and "Изпратени" still show all such rows. The period lives until a reload. The card of the shown list looks active (tint, ring of its colour); a second click on it shows all customers. The card "Всички клиенти" is a button too: a click shows all customers (status filter cleared, search kept), and it looks active when no list or status filter is on. Outside the "Очакващи SMS" card list, "Действия" has only edit and delete (no "Изпрати"); the staff send only from that list (staff, 2026-11-15). | 2026-11-15 |
| D23 | Each banner on the dashboard has a close button (×). A closed banner stays closed until a reload, or until its problem goes away and comes back. The red box of the server state in the menu has no close button. | 2026-11-15 |
| D24 | The customer table shows one page of rows: 25 (default) / 50 / 100 per page, chosen under the table, kept until a reload. The split is in the browser only (`public/pages.js`); the server still sends all customers, and the cards count all. Under the table: "Показани 26–50 от 312", page buttons (first, last, two on each side, "…" for a gap) and "Редове". A new search, filter, card or period goes to page 1. A send, edit or delete keeps the page. | 2026-11-15 |
| D25 | The staff app knows the official days off by itself, for any year (2000–2099): `lib/holidays.js` computes them from the law (fixed dates, Orthodox Easter, Labour Code art. 154 weekend rule). The Nager.Date API adds the one-time days off: the app checks it at most once in 30 days (this year and the next), when the app starts or the page loads, and on "Провери сега". This is not a timer job (D4). Only the year and the country go out. No internet = the law and the last good check stay. The check result is in the Excel sheet "Официални празници" and the setting "Последна проверка на празниците" (the app writes them). The staff add their own days off (force majeure) in a calendar in "Настройки": one month at a time (◀ ▶), grey = weekly day off, red = official holiday (always red, also if the staff added it), orange = added by the staff; a click adds or removes a staff day; no extra list and no long text (staff, 2026-11-15). After each change the customers load again and a toast says how many reminders moved (staff, 2026-11-15). | 2026-11-15 |
| D26 | No "Прегледът мина" button. A customer who passed the inspection gets the new date in "Последен преглед" (pencil or Excel). The app then sets "Следващ преглед" one year later, clears the SMS mark, and the status is "Очаква". A customer who did not come stays "Просрочен" (owner, 2026-11-15). | 2026-11-15 |
| D27 | Backup: the daily copy stays (one a day, 30 kept, in `backups/`). No "Копие на USB" button: it was built in chapter 09 and removed in chapter 10 (owner, 2026-11-15). | 2026-11-15 |
| D28 | **Under question (O7): the owner asks the staff first.** One plate = one row. The app refuses a second customer with the same plate: "Добави" and edit give a message with the name of the customer who has it; in the Excel file the first row loads and a later row with the same plate is a bad row (banner, section 7). The same phone on two rows is allowed: one person can have two cars. For the compare only: no spaces, capital letters, and a Cyrillic letter counts as its Latin twin (`plateKey` in `lib/validate.js`). The saved plate stays as typed (owner, 2026-11-15). | 2026-11-16 |
| D29 | "Настройки" has a card "Файл с данни" at the end: the full path of `клиенти.xlsx` and a button "Отвори папката" that opens the data folder in the file manager (Explorer, Finder). The request gives no path: the server opens only the data folder (`lib/folder.js`). Was O6 (owner, 2026-11-16). | 2026-11-16 |
| D30 | An SMS that went out is never lost. After the send, the save is tried 4 times (1 second between). If the Excel file is still busy, the send is kept in `незаписани-sms.json` in the data folder. Each read puts it on the customer (the row shows "Изпратен", a second SMS is refused) and the first read with a free file writes it into Excel and removes the small file. The staff do nothing; the page says "затворете Excel". Only if the small file cannot be written does the old message "SMS е изпратен, но не е записан" show (owner, 2026-11-16). | 2026-11-16 |
| D31 | The Excel file shows three computed columns to the staff: "Следващ преглед", "Напомняне на", "Статус" (grey, at the end of sheet "Клиенти"). They are a copy of what the dashboard shows. The app writes them on each save. A read writes them again when a value is old (a new day, a hand edit in Excel, a new day off): so the first page load of a day saves the file one time. The app never reads them as data: a value that the staff type there is overwritten. An old file with no such columns gets them after the last column in use. With the file open in Excel the columns stay old until the next page load with a free file; the dashboard is always right. The time of the SMS was in the file already ("SMS изпратен на"). This changes the rule of 2026-11-13 "no computed column" (staff request, owner, 2026-11-16). | 2026-11-16 |
| D32 | The staff file is built on GitHub, not on the owner's PC (`.github/workflows/build.yml`): Windows, Linux, and Mac (Apple chip, for the owner only). Releases are automatic, by the commit words (Conventional Commits): a push to `master` with a commit that changes `staff/` and starts with `fix:` or `perf:` (patch, 1.0.1), `feat:` (minor, 1.1.0), or `feat!:` / `fix!:` / a `BREAKING CHANGE:` line (major, 2.0.0) makes the tag and a GitHub Release. Other words (`docs:`, `test:`, `chore:`, no word) make no release. The first release is v1.0.0 (`staff/tools/next-version.mjs`). The Release has `GTP-Napomnyane-windows.zip`, `GTP-Napomnyane-linux.zip`, `GTP-Napomnyane-mac.zip`; in each zip the file has its name `ГТП-Напомняне(.exe)` (D35). "Run workflow" on the Actions tab gives a test build with no release. One workflow (`build.yml`, "Staff tests and build") runs on each push that changes `staff/`: first the tests in both time zones, one time; then, only if they pass and a version is due, the build. Built files never go into git. A Release is public: a `feat:`/`fix:` commit in `staff/` goes to the staff at once (owner, 2026-11-16). The files have no signature, and none is bought: on Windows the staff click "Още информация" → "Изпълни въпреки това" one time per new version (`staff/ИНСТРУКЦИЯ.md`, part 1). The Mac file is for the owner only: System Settings → Privacy & Security → "Open Anyway", or `xattr -d com.apple.quarantine <file>` (owner, 2026-11-16). | 2026-11-16 |
| D33 | Each customer has a vehicle type: "Лек автомобил" (default), "Джип" (see O9), "Автобус", "Електромобил", "Камион", "Трактор" (truck and tractor: owner, 2026-12-03; the old rule "no tractor" was for ЕГЕР only). Time to the next inspection: a setting for each type (D37). 29 Feb, 31 Aug and similar go to the last day of the month. The form is wide (`modal-xl`, so the 6 types and "Нов" fit in one line, owner 2026-12-03) with short rows; the vehicle types are small buttons (icon on the left of the word); a separate button "Нов" (on / off) marks a new car; the table shows the icon and a "Нов" badge. The vehicle icons are our own side-view SVG files in `staff/public/icons/` (car, jeep, bus, electric, truck, tractor). The page uses each file as a mask (stencil) and paints it in the colour of the type: car blue, jeep green, bus orange, electric teal, truck purple, tractor olive brown. The colours live only in `style.css` (`.vt-*`). The electric car has its own shape (round hatchback, big lightning bolt, charging plug) so it does not look like the car. "Нов" uses Bootstrap `bi-star`. No emoji. Chosen by the owner after a compare with Bootstrap Icons, which look alike and have no jeep (2026-11-22). Excel column "Вид": empty = "Лек автомобил"; column "Нов": "Да", "Не" or empty; an unknown word is a bad row. "Нов": the first inspection after 36 months from the first registration (D37). | 2026-11-22 |
| D34 | Each customer has a way to be told: "SMS" (default) or "Обаждане" (a phone call). The form has 2 buttons. The card and list "Очакващи SMS" is now "За известяване". In it, an "Обаждане" customer has a phone icon and a button "Обадих се" in place of "Изпрати"; the app asks "yes / no", then saves the day and time in the column "Обаждане на" (grey, the app writes it). A call counts the same as an SMS for D21: one per cycle, none after the expiry date, a new inspection date or a new phone clears it. Status name: "Обадено" in place of "Изпратен". The engine refuses an SMS to an "Обаждане" customer and a call mark for an "SMS" customer. The card and list "Изпратени SMS" is now "Известени" (status filter "Известени", "Известени (период)"): it shows SMS and calls; its column is "Известен на". An SMS row has the SMS icon `bi-chat-text` on the status "Изпратен" and before the time in "Известен на"; a call row has the phone icon. The word "Изпратен" and the Excel column "Статус" stay (owner, 2026-12-03). A call mark has no wait file (D30): with the file open in Excel the mark is refused and the staff click again after they close Excel. Excel column "Известяване": empty = "SMS"; an unknown word is a bad row. Old files get the three new columns at the end (owner, 2026-11-22). | 2026-11-22 |
| D35 | The staff app is a product for many service shops, not only ЕГЕР ООД. Product name: "ГТП Напомняне" (folder and file: "ГТП-Напомняне", Release zips `GTP-Napomnyane-*.zip`). No shop name in its code. Each shop types its own name in "Настройки" → "Име на фирмата" (Excel sheet "Настройки", row "Име на фирмата"; empty by default; 40 characters at most, one line). The name shows at the top left, with "ГТП Напомняне" under it, and in the page title; with no name the top left shows "ГТП Напомняне". The SMS template fills `{{фирма}}` with it. New default template: "{{фирма}}: ГТП на {{регистрационен-номер}} изтича {{дата}}. Запазете час" (one SMS with a shop name of up to 21 characters). A saved template stays as it is. The plate name is `{{регистрационен-номер}}`: "{{номер}}" reads like a phone number; the old `{{номер}}` still fills (owner, 2026-12-03). `{{вид-превозно-средство}}` gives the vehicle type in small letters ("лек автомобил", "джип", "автобус", "електромобил", "камион", "трактор"; empty for an unknown type), and `{{модел}}` the make and model ("Mercedes-Benz Intouro"). The table column is "Превозно средство", not "Автомобил" (owner, 2026-12-03). Data folder: `Документи\ГТП-Напомняне\`; an old `Документи\ЕГЕР-Сервиз\` with `клиенти.xlsx` stays in use while the new folder has no data file. Sidebar icon and favicon: a phone that rings (Bootstrap `bi-phone-vibrate`): the app does SMS and calls. Internal names stay: `EGER_DATA_DIR`, app id `eger-staff`, the repo name. The public site (`site/`) is the site of ЕГЕР ООД and keeps its name (owner, 2026-12-03). | 2026-12-03 |
| D36 | The table has a vehicle filter: icon buttons (one for each type, the name in the title) and "Нов", in the top line next to "Добави клиент" (owner, 2026-12-03, after the compare of a filter row, the table head, a tag and a drop-down). A click on a type shows only that type; a second click shows all types again; one type at a time. "Нов" is on / off: only the new ones. A pressed button has the colour of its type. A click on the vehicle icon or the "Нов" mark in a table row sets the same filter. The filter works together with the search, the status filter and the cards (for example "За известяване" + "Автобус"). The numbers on the cards do not change: they count all customers. The filter is not saved: a reload shows all types. One filter row over the table fills the width: the search, and the status field (only with "Всички клиенти" or one of its own statuses; no card options in it) or, in a card list, the period buttons of the card (a quarter for the search, three quarters for the buttons) (owner, 2026-12-03). | 2026-12-03 |
| D37 | The staff set the inspection times in "Настройки", card "Срок до следващ преглед" (no new app version when the law changes). One row for each vehicle type and one for "Нов (първи преглед)": the months of the first rule (whole number 1–60; defaults car 12, jeep 12, bus 6, electric 12, truck 12, tractor 12, "Нов" 36). A new law: "Нов срок" → months + "за прегледи от" a date. A rule with a date counts for the inspections **on that day or later**; the inspections before it keep the old months, so the saved dates do not move (owner, 2026-12-03: "the law starts 01.01, inspections already set for 05.03 stay"). Each inspection takes the last rule that started on or before its date. A change of the first rule's number is a typo fix: it moves the dates of the inspections under that rule. "Нов": the date in "Последен преглед" is the first registration; the first inspection comes after the months of "Нов", for every type. When the staff type a new date for a "Нов" customer, the app asks if it was the first inspection; "yes" takes away "Нов". The days from the reminder to the expiry (1–60, default 7) are a shop setting, not a law: a change counts at once. Excel sheet "Настройки": rows "Месеца до следващ преглед: <вид>", "Месеца до следващ преглед: <вид> от ДД.ММ.ГГГГ", "Дни от напомнянето до изтичането"; a hand edit counts; a bad row is a problem and is not used; an old file uses the defaults and gets the rows at the next save. New customers, edits, the SMS check and the call check use the same rules. SMS and call marks stay. The page shows the defaults at once, before the server answers. | 2026-12-03 |
| D38 | The staff app has its own docs in `docs/staff/`: overview, architecture, components, data model, domain model, runtime flows, HTTP API, security, build and release, tests, contributor guide, known risks, glossary, roadmap. Diagrams are Mermaid in the Markdown (no tool, no build step, D10). One ADR file in `docs/staff/adr/` for each D-row that touches the staff app (the site-only rows have none). This file stays the law: if an ADR or a doc and this file disagree, this file wins. A change to a D-row updates its ADR in the same session. A change to routes, modules, Excel columns or flows updates the matching doc in `docs/staff/` (owner, 2026-12-03). | 2026-12-03 |
| D17 | The public site stays plain HTML (D10), also with more pages. No Angular or other app framework: a client-rendered app is worse for SEO and needs a build. If the copied navbar and footer become a pain (about 6+ pages), the next step is a static site generator, decided then. | 2026-11-14 |

## 3. Open questions

| # | Question | Default until answered |
|---|---|---|
| O2 | "Send to all due today" button? | No. One SMS at a time. |
| O3 | Where is the Excel file on the staff PC? | `Documents\ГТП-Напомняне\клиенти.xlsx` (old installs: `Documents\ЕГЕР-Сервиз\`, D35). `EGER_DATA_DIR` overrides it. Linux: the documents folder of the desktop (`XDG_DOCUMENTS_DIR` in `user-dirs.dirs`, for example `~/Документи`); an old file in `~/Documents/ГТП-Напомняне` or `~/Documents/ЕГЕР-Сервиз` stays in use; no setting = `~/Documents` (2026-11-17). |
| O5 | Extra pages that the staff want. | Wait for the talks with the staff. |
| O8 | How long to the next inspection for an electric vehicle? The staff give the details later (owner, 2026-11-22). | 1 year, like a car. Since D37 the staff set it themselves in "Настройки". |
| O9 | Does the staff need the vehicle type "Джип"? They confirm later (owner, 2026-11-22). | Keep "Джип", 1 year. |
| O7 | Can two rows have the same plate in real work (example: a plate that moved to a different car, a new owner of the car)? The owner asks the staff (2026-11-16). | D28 stays in the code as built. Do not give this version to the staff before the answer. No help text for D28 before the answer. |

## 4. Architecture rules

### Public site
- Static files only. No `/api/` call. No link to the staff app.
- Mobile first. Check each change at 360 px width.
- All paths are relative (`images/a.jpg`, not `/images/a.jpg`).
- File names: Latin letters, no spaces.
- No form, no tracking, no cookies.
- All visible text sits in the HTML in a way that a second language can be added later (no text inside images, no text built in JavaScript).

### Staff app
- The engine listens on `127.0.0.1` only. It serves only `staff/public/`.
- One job per file. Layers go one way: `server.js` (start) → `app.js` (routes) → `lib/reminders.js`, `lib/sms.js` → `lib/store.js`, `lib/dates.js`. A lower layer never imports a higher one.

| File | Job |
|---|---|
| `staff/server.js` | Start only: key files, data file, port, browser. |
| `staff/app.js` | Routes and static files (`createApp()`). No business logic. A test loads it with no open port. |
| `staff/lib/validate.js` | Checks of the request input. Pure functions. |
| `staff/lib/guard.js` | Who can call the server (`Host`, `Origin`, `Content-Type`). Security headers. |
| `staff/lib/store.js` | The only code that touches the Excel file (repository pattern). |
| `staff/lib/dates.js` | All date math. Pure functions. |
| `staff/lib/holidays.js` | The official days off by the law, joined with the checked days. Pure functions. |
| `staff/lib/holiday-check.js` | The check of the days off on the internet (D25). Same layer as `sms.js`. |
| `staff/lib/reminders.js` | Status and due rules. Pure functions. |
| `staff/lib/sms.js` | Build text, send through Twilio. |
| `staff/lib/paths.js` | Data folder, backup folder, key files (`настройки.env` in the data folder first, `staff/.env` second). |
| `staff/lib/folder.js` | Opens the data folder in the file manager (D29). |
| `staff/lib/port.js` | The port at start: 3000–3010; a running copy of the app gets the browser, not a second server. |
| `staff/public/sms-text.js` | SMS length, cost, template fill. Shared by engine and browser. |

- A value has one home. No number or text is written two times (example: the SMS price).
- Do not store what can be computed. `status`, `nextServiceDate`, `nextReminderDate` are computed on each read. The Excel file shows a copy of them to the staff (D31); the app writes that copy and never reads it as data.

## 5. Date and reminder rules

- A date is `YYYY-MM-DD` text. Build it from local parts (`getFullYear`, `getMonth`, `getDate`). **Never** use `toISOString()` for a date.
- One exception, in `lib/dates.js` only: an Excel cell. Excel has no time zone, and `exceljs` gives a date cell as a `Date` whose **UTC** parts are the numbers in the cell. So a cell is read and written with UTC parts. Local parts move the day west of UTC. (Chapter 05, 2026-11-13.)
- `nextServiceDate` = `lastServiceDate` + the months of the rule in "Настройки" that counts on the `lastServiceDate` day, for the vehicle type, or for "Нов" when the customer is new (D37; defaults: 12, bus 6, "Нов" 36). No such day in the month (29 Feb, 31 Aug + 6) → the last day of the month. Never moved (D6).
- `nextReminderDate` = `nextServiceDate` − the reminder days of "Настройки" (D37; default 7). If that day is a day off, go **earlier** to the nearest work day (D7).
- Days off = the weekly days off + the official days off (law + internet check, D25) + the staff's own holiday list. The weekly days off and the staff's list are settings in the Excel file. Default weekly days off: Sunday, Monday.
- Examples: reminder on Sunday → Saturday. Reminder on Monday → Saturday. Saturday is a holiday too → Friday.
- Status, in this order (D21): `overdue` (`nextServiceDate` is before today) → `sent` (`smsSentAt` or `calledAt` is set, for the present cycle, D34) → `due` (reminder date is today or before today) → `pending`. In Bulgarian: "Просрочен", "Изпратен" ("Обадено" after a call), "За днес", "Очаква".
- `overdue` wins over `sent`: the staff see each customer who did not come. On the expiry day itself the customer is not yet `overdue`.
- There is no "disabled" customer (D19). To stop the reminders for a customer, the staff delete the customer.
- An SMS belongs to the present cycle only if its day is **after** `lastServiceDate`. An SMS from the day of the inspection or before it counts as empty. So a new date typed in Excel starts the next year with no other step (chapter 06, 2026-11-14).
- A `due` customer stays `due` until the staff send, or until the expiry date is past. A missed reminder day loses nothing before the expiry date. The staff must send on the reminder day (owner, 2026-11-15; he looks at this again after the first weeks of use).
- An `overdue` customer stays on the list until the staff type the new inspection date or delete the customer. The new date gives `pending` and an expiry one year later.
- "Изпрати" sets `smsSentAt` only. A new `lastServiceDate` (dashboard edit or Excel) clears it. That starts the next year. There is no "Прегледът мина" button (D26).
- One SMS for each cycle (D21). Only a `due` or `pending` row has the "Изпрати" button. The engine refuses a second SMS (`ALREADY_SENT`) and an SMS after the expiry date (`EXPIRED`). There is no `force`.
- One exception: a new phone number in the dashboard edit clears `smsSentAt`, because the SMS went to a wrong number. A phone that is changed in Excel does not do this.
- There is no simulated send. With no Twilio keys in `.env` the send is refused, nothing is saved, and the dashboard shows a banner. Tests of the real flow use the owner's Twilio developer account (owner, 2026-11-14).

## 6. Security rules

- **Secrets:** Twilio keys live only in `staff/.env` (developer) or `настройки.env` in the data folder (staff PC, D35; the built app unpacks into a temp folder). `.env` and `*.env` are in `.gitignore`. Keys never reach the browser and never go into a log. `.env.example` has empty values.
- **Data in git:** only invented test customers. Never a real name, phone, or plate. `staff/data/`, `backups/`, `*.xlsx` are in `.gitignore`.
- **Local server:** no `cors` package. Each `/api/*` request must have `Host` = `localhost:PORT` or `127.0.0.1:PORT`. A request with a foreign `Origin` gets 403 (read or write). A write request must be `Content-Type: application/json`, or it gets 415. The server sends no CORS header.
- **Input:** the server checks every field. It accepts a fixed list of fields and ignores all others. Phone: `^\+[1-9]\d{7,14}$` (one rule, in `lib/validate.js`, for a request and for an Excel row). Dates: real `YYYY-MM-DD`. A request cannot set an inspection date in the future; a future date that is already in the file can stay. Template: 500 characters at most. Body limit 100 kb.
- **Output:** all customer text goes through `escHtml` (it escapes `& < > " '`). No customer text inside an `onclick`. No inline `onclick` at all and no inline script: a button has `data-action`, and `scripts.js` is a module. A `Content-Security-Policy` header allows self and the CDN hosts only (inline styles are allowed, Bootstrap needs them).
- **Logs:** in live mode, log the customer ID and the Twilio SID. Never the phone with the text.
- **Dependencies:** `npm audit` shows no high or critical finding before a release. Do not use the `xlsx` npm package. Use `exceljs`.
- **Errors:** the user sees a clear Bulgarian message. The stack trace stays in the console.

## 7. Data safety rules (Excel)

- Write to a temp file in the same folder, then rename it over the real file.
- Before the first write of each day, copy the file to `backups/`. Keep 30.
- Check the Excel lock **before** an SMS send, not after. If the file gets busy after the send, the mark waits in `незаписани-sms.json` (D30). The store is the only code that reads and writes that file.
- An Excel lock = the lock file `~$клиенти.xlsx`, `EBUSY`, or (Windows only) `EPERM` / `EACCES`. On a Mac, `EPERM` / `EACCES` is no access to the folder (macOS privacy), with its own message (chapter 09).
- A bad row gives a report with sheet, row, and reason. Good rows still load. Never a crash. A bad value in the sheet "Настройки" is not a skipped row: the app uses the default value, and the banner says so (`usesDefault`).
- `Телефон` is a text column.
- A write changes the workbook in place. Rows that did not load (bad rows) and columns that the staff added stay in the file.
- The file has three computed columns for the staff to read: "Следващ преглед", "Напомняне на", "Статус" (D31). Only the store writes them. They are not required: a file without them loads, and the store adds them. (Until 2026-11-16 the rule was "no computed column".)
- One write at a time: the store runs its writes in a queue. A read that makes the computed columns right loads the file fresh inside that queue, so it cannot put back old customer data.

## 8. Code rules

- Node ESM (`import`), `async`/`await`. Plain JavaScript in the browser.
- Small functions. Logic that has a rule gets a pure function and a test.
- Browser: one `api(method, path, body)` helper. It checks `res.ok` and throws the server text. No empty `catch`.
- Browser: no `confirm()`, `alert()` or `prompt()`. A yes / no question uses `ask()` in `scripts.js` (chapter 08, 2026-11-15).
- Code comments and identifiers in English. Text that the user sees in Bulgarian.
- A comment says **why**, not what.
- No new dependency without a reason written in the commit message.

## 9. Test rules

- Runner: `node --test`. Tests live in `staff/test/`.
- Date tests run in two time zones: `TZ=Europe/Sofia` and `TZ=UTC`.
- A bug fix comes with a test that fails before the fix.
- All tests pass before a commit.
- The test data file comes from `staff/tools/make-test-data.js`. It is never a copy of a real file.
- A test with a real SMS send uses only short English words in the template and the customer values. No Bulgarian: it is UCS-2 (70 characters per SMS) and uses up the Twilio test limit fast (owner, 2026-11-14).

## 10. Work rules

- One chapter = one work session. All work is on `master`. No chapter branches (owner, 2026-11-13).
- Before work: read `CLAUDE.md`, this file, `progress.md`, and the one chapter.
- Do only the work of that chapter. Write other findings into `progress.md` → "Found on the way".
- After work: tick the chapter checklist and update `progress.md`.
- A new or changed D-row for the staff app: write or change its ADR in `docs/staff/adr/` in the same session (D38). A change to routes, modules, Excel columns or flows: change the matching doc in `docs/staff/`.
- Commit messages: one short line that says what changed, in English, imperative ("Fix date shift in dates.js").
- After every file change, give the owner a commit message for it. The owner reviews, then decides. Never commit or push without the owner's word.

## 11. Definition of done (every chapter)

1. The chapter's "Done when" list is true.
2. Tests pass.
3. No secret and no real data in the diff.
4. `progress.md` and the docs match the code. For the staff app this includes `docs/staff/` and its ADRs (D38).
