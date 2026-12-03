# 3. Components

All paths are in [`staff/`](../../staff/). All files are ES modules.

## C4 level 3 — server modules and their imports

```mermaid
flowchart TB
  server["server.js"]
  app["app.js"]
  store["lib/store.js"]
  sms["lib/sms.js"]
  hc["lib/holiday-check.js"]
  rem["lib/reminders.js"]
  val["lib/validate.js"]
  hol["lib/holidays.js"]
  dates["lib/dates.js"]
  paths["lib/paths.js"]
  port["lib/port.js"]
  guard["lib/guard.js"]
  folder["lib/folder.js"]
  smstext["public/sms-text.js"]

  server --> paths
  server --> port
  server -.->|"dynamic import after dotenv"| app
  server -.->|"dynamic import"| store
  app --> store
  app --> sms
  app --> hc
  app --> rem
  app --> val
  app --> hol
  app --> dates
  app --> paths
  app --> port
  app --> guard
  app --> folder
  app --> smstext
  sms --> store
  sms --> rem
  sms --> dates
  sms --> smstext
  hc --> store
  hc --> hol
  hc --> dates
  store --> rem
  store --> val
  store --> dates
  store --> paths
  store --> smstext
  val --> rem
  val --> dates
  val --> smstext
  rem --> hol
  rem --> dates
  hol --> dates
  folder --> paths
```

`lib/dates.js`, `lib/paths.js`, `lib/port.js` and `lib/guard.js` import no project module. There are no cycles. `server.js` imports `app.js` and `store.js` only after `dotenv` has loaded the key files, so they see the keys.

## Server modules

| Module | Kind | Job | Main exports |
|---|---|---|---|
| `server.js` | start | Crash handlers that keep the window open, key files, data file, port, browser. | — |
| `app.js` | routes | Express app with all routes and the error map. No business rule. | `createApp({ autoHolidayCheck, fetchHolidays, openFolder })` |
| `lib/store.js` | infrastructure | The only code that touches the Excel file and `незаписани-sms.json`. Read, parse, bad rows, write in place, backups, lock check, computed columns. | `readData`, `writeData`, `writeHolidayCheck`, `ensureDataFile`, `addPendingSend`, `assertWritable`, `isLocked`, `StoreError`, `generateId`, `statusName`, `VEHICLE_NAMES`, `STATUS_NAMES`, `DEFAULT_TEMPLATE` |
| `lib/sms.js` | service | Builds the SMS text and sends it through Twilio. Save with retry, then the pending file. | `sendReminder`, `buildSmsText`, `smsMode`, `SendError` |
| `lib/holiday-check.js` | service | Checks the Nager.Date API at most once in 30 days. | `runHolidayCheck`, `checkHolidaysInBackground`, `checkIsDue`, `fetchYear`, `mergeChecked`, `lastCheckError` |
| `lib/folder.js` | service | Opens the data folder in the file manager (D29). | `openDataFolder`, `openFolderCommand` |
| `lib/reminders.js` | pure rules | Inspection months, next inspection date, reminder date, status, cycle marks, send and call checks. | `withComputed`, `statusOf`, `nextServiceDate`, `nextReminderDate`, `inspectionMonths`, `sentInThisCycle`, `startNewCycle`, `markSent`, `markCalled`, `startNewSend`, `sendBlock`, `callBlock`, `VEHICLE_TYPES`, `RULE_KEYS` |
| `lib/validate.js` | pure rules | Checks of every request body. Plate compare key. | `checkCustomer`, `checkTemplate`, `checkHolidays`, `checkInspectionSettings`, `plateKey`, `samePlateCustomer`, `PHONE` |
| `lib/holidays.js` | pure rules | Official days off of Bulgaria by the law (fixed dates, Orthodox Easter, Labour Code art. 154), 2000–2099. | `officialHolidays`, `officialDates`, `legalHolidays`, `orthodoxEaster` |
| `lib/dates.js` | pure rules | All date math on `YYYY-MM-DD` text. Excel cell conversion with UTC parts. | `localDateText`, `localDateTimeText`, `addDays`, `addMonths`, `workDayOnOrBefore`, `isDayOff`, `excelDateToText`, `textToExcelDate` |
| `lib/paths.js` | infrastructure | Data folder, file names, backup folder, lock file, pending file, key files. | `dataDir`, `dataFile`, `backupDir`, `lockFile`, `pendingSendsFile`, `envFiles` |
| `lib/port.js` | infrastructure | Port 3000–3010; finds a running copy of the app. | `candidatePorts`, `choosePort`, `askIsOurApp`, `APP_ID` |
| `lib/guard.js` | infrastructure | Security headers and the `/api` request guard. | `securityHeaders`, `apiGuard`, `refusalOf` |

## Browser modules (`staff/public/`)

| Module | Job | Exports | Used by |
|---|---|---|---|
| `index.html` | The one page: sidebar, banners, dashboard view, settings view, modals, the yes/no dialog. | — | browser |
| `scripts.js` | The entry module: state, API calls, drawing, event handling (about 1,300 lines). | — | `index.html` |
| `card-lists.js` | Rules of the four cards and their periods. Vehicle filter. | `inSendList`, `inSentList`, `inComingList`, `inOverdueList`, `notifiedAt`, `matchesVehicle`, `*_PERIODS` | `scripts.js`, tests |
| `pages.js` | Splits the table into pages (D24). | `PAGE_SIZES`, `pageCount`, `clampPage`, `pageButtons` | `scripts.js`, tests |
| `calendar.js` | Helpers of the days-off calendar in "Настройки" (D25). | `monthWeeks`, `dayKind`, `movedReminders`, `MONTH_NAMES` | `scripts.js`, tests |
| `sms-text.js` | SMS length and segments (GSM-7 / UCS-2), template fill, plate normalise. **Shared with the server.** | `measureSms`, `fillTemplate`, `formatDateBg`, `normalizePlate`, `unknownTemplateNames` | `scripts.js`, `app.js`, `lib/sms.js`, `lib/store.js`, `lib/validate.js`, tests |
| `style.css` | Layout, card colours, vehicle colours (`.vt-*`), calendar colours. | — | `index.html`, help pages |
| `icons/*.svg` | Vehicle stencils, painted with CSS masks (D33). | — | `style.css` |
| `help/` | Staff guide: `index.html` + 11 task pages, `help/js/tasks.js` (the one list of tasks), `help-nav.js`, `practice.js`, screenshots in `img/`. | `HELP_TASKS`, `practiceDate` | sidebar "Помощ", tests |

Bootstrap 5.3, Bootstrap Icons and two Google Fonts come from CDNs. There is no local copy.

### Inside `scripts.js`

| Part | Functions |
|---|---|
| Start | `init()` loads customers, template, holidays, data file path, inspection settings, server status at the same time. |
| Timer | `tick()` every 5 s and on window focus: `checkServer()`, `reloadOnNewDay()`. This is only a check of the page, not a send job. |
| Transport | `serverFetch()`, `api(method, path, body)`, `readReply()` |
| Drawing | `refresh()` → `renderTable()`, `renderStats()`; `renderPager()`, `renderCalendar()`, `renderInspectionRows()`, `renderCounter()`, `renderHelpMenu()` |
| Actions | `ACTIONS` list, for example `showCardList`, `setPeriod`, `previewSms`, `confirmSend`, `markCalled`, `saveCustomer`, `deleteCustomer`, `saveTemplate`, `saveInspectionSettings`, `checkHolidaysNow`, `openDataFolder` |
| Dialogs | `ask()` (yes / no, a native `<dialog>`), toasts |

## Tools (`staff/tools/`)

| Tool | Job |
|---|---|
| `make-test-data.js` | Writes about 50 invented customers to the data file (`npm run test-data`). |
| `build.mjs` | Builds one file per OS with caxa (`npm run build`). |
| `next-version.mjs` | Finds the next version from the commit words (CI). |
| `guide-shots.mjs` | Makes the screenshots of the help pages (needs Playwright, not in `package.json`). |
| `json-to-xlsx.js` | One-time import of the old `customers.json`. History only. |

## npm dependencies

| Package | Why |
|---|---|
| `express` 4 | HTTP server and static files |
| `exceljs` | Read and write `.xlsx` (specs section 6: not the `xlsx` package) |
| `twilio` | Send the SMS (loaded only at a send) |
| `dotenv` | Read `настройки.env` and `staff/.env` |
| `caxa` (dev) | Pack Node and the app into one file |
| `nodemon` (dev) | `npm run dev` |

`overrides.uuid` in `package.json` keeps `npm audit` clean for `exceljs`.
