# 07 — HTTP API of the staff app

The staff app has one local HTTP server. The browser page (`staff/public/`) is its only client. All routes are in [`staff/app.js`](../../staff/app.js), in `createApp()`. [`staff/server.js`](../../staff/server.js) only starts the server on `127.0.0.1`.

The rules are in [specs §4](../../plan/specs.md#4-architecture-rules) and [specs §6](../../plan/specs.md#6-security-rules). The data is in [04 — Data model](04-data-model.md). The flows are in [06 — Runtime flows](06-runtime-flows.md). The guard is in [08 — Security](08-security.md).

## 1. Middleware order

`createApp()` sets up the app in this order:

| # | Step | Code | Job |
|---|---|---|---|
| 1 | `app.disable('x-powered-by')` | `app.js` | No "X-Powered-By: Express" header. |
| 2 | `securityHeaders` | [`lib/guard.js`](../../staff/lib/guard.js) | Sets `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer` on each answer. |
| 3 | `apiGuard` on `/api` | `lib/guard.js` | Checks `Host`, `Origin` and `Content-Type`. A refusal gives 403 or 415. |
| 4 | `express.json({ limit: '100kb' })` | Express | Reads a JSON body. A broken body gives 400. A body over 100 kb gives 413. |
| 5 | `express.static(PUBLIC_DIR)` | Express | Serves only `staff/public/`. `/` gives `public/index.html`. |
| 6 | The routes | `app.js` | See section 3. |
| 7 | `/api` fallback | `app.js` | Any other `/api` address gives 404 JSON `{ error: 'Невалидна заявка.' }`. |
| 8 | Error handler | `app.js` | Turns an error into a status and a Bulgarian message (section 4). |

The guard runs before the body parser. So a write with a wrong type gets 415, and its body is never read.

A path outside `/api` that is not a file of `public/` gets the default 404 of Express. The engine code, the data and `.env` are not in `public/`, so the server never gives them.

## 2. The `route()` wrapper

```js
const route = handler => (req, res, next) => handler(req, res, next).catch(next);
```

Express 4 does not catch an error from an `async` route. Without `route()`, a locked Excel file would stop the whole server. `route()` gives each error to the error handler (section 4). Every `async` route uses it. `GET /api/status` and `GET /api/data-file` do not use it: they do no `await`.

## 3. Routes

All bodies and answers are JSON. Each error answer is `{ error: '<Bulgarian text>' }`. Some have a `code` too. Each route can also give the guard answers 403 and 415, and the body answers 400 and 413 (section 4). They are not repeated in the table.

"Reads the file" means: the route calls `readData()` (or `loadData()`, which is `readData()` plus `withComputed()`). Such a route can also get 423 (`LOCKED`) or 500 (another `StoreError`).

### 3.1 Customers

| Method and path | Job | Request body | Answer | Status codes | Browser caller |
|---|---|---|---|---|---|
| `GET /api/customers` | All data: customers with computed fields, settings, holidays, problems. Starts the holiday check when it is due. | — | The data object of `readData()`; each customer has `nextServiceDate`, `nextReminderDate`, `status` | 200, 423, 500 | `loadCustomers()` |
| `GET /api/customers/:id` | One customer. | — | The customer with computed fields | 200, 404, 423, 500 | none |
| `POST /api/customers` | Add a customer. | `name`, `phone`, `address`, `carModel`, `carPlate`, `lastServiceDate`, `vehicleType`, `contactBy`, `isNew` | The new customer with its ID and computed fields | 201, 400, 423, 500 | `saveCustomer()` |
| `PUT /api/customers/:id` | Edit a customer. A new date starts a new cycle. A new phone clears the SMS and call marks. | The same fields as POST. A missing field keeps its saved value. | The changed customer | 200, 400, 404, 423, 500 | `saveCustomer()` |
| `DELETE /api/customers/:id` | Delete a customer. | — (the browser sends `{}` as JSON) | `{ success: true }` | 200, 404, 423, 500 | `deleteCustomer()` |
| `POST /api/customers/:id/send-sms` | Send the reminder SMS (`sendReminder()`). | Ignored (`{}`) | `{ success, customer, sid, savedLater }` | 200, 404, 409, 423, 500, 502, 503 | `confirmSend()` |
| `POST /api/customers/:id/called` | Save the call mark "Обадих се" (D34). | Ignored (`{}`) | `{ success, customer }` | 200, 404, 409 (`code`: `SMS_ONLY`, `EXPIRED`, `ALREADY_SENT`), 423, 500 | `markCalled()` |
| `POST /api/preview-sms/:id` | The SMS text for one customer. Changes no data. | Ignored (`{}`) | `{ body, measure, pricePerSegment }` | 200, 404, 423, 500 | `previewSms()` |

### 3.2 State and data file

| Method and path | Job | Request body | Answer | Status codes | Browser caller |
|---|---|---|---|---|---|
| `GET /api/status` | Is the server up? Can it send SMS? | — | `{ app: 'eger-staff', smsMode: 'live' \| 'off' }` | 200 | `checkServer()` (every 5 s). Also `askIsOurApp()` in `lib/port.js` at a second start. |
| `GET /api/data-problems` | The rows of the file that did not load. | — | `{ problems: [{ sheet, row, reason, usesDefault? }] }` | 200, 423, 500 | `loadDataProblems()` |
| `GET /api/data-file` | The full path of `клиенти.xlsx` (D29). | — | `{ file }` | 200 | `loadDataFile()` |
| `POST /api/data-file/open-folder` | Opens the data folder in the file manager (D29). The request gives no path. | Ignored (`{}`) | `{ success: true }` | 200, 500 (the folder did not open) | `openDataFolder()` |

### 3.3 Settings

| Method and path | Job | Request body | Answer | Status codes | Browser caller |
|---|---|---|---|---|---|
| `GET /api/template` | The SMS template, the price and the shop name. | — | `{ template, pricePerSegment, businessName }` | 200, 423, 500 | `loadTemplate()` |
| `PUT /api/template` | Save them. | `{ template, pricePerSegment, businessName? }` | `{ template, pricePerSegment, businessName, unknownNames }` | 200, 400, 423, 500 | `saveTemplate()` |
| `GET /api/inspection-settings` | The inspection rules and the reminder days (D37). | — | `{ inspectionRules, reminderDaysBefore }` | 200, 423, 500 | `loadInspectionSettings()` |
| `PUT /api/inspection-settings` | Save them. | `{ inspectionRules: { car: [{ from, months }], …, new: [...] }, reminderDaysBefore }` | The checked value, same shape | 200, 400, 423, 500 | `saveInspectionSettings()` |
| `GET /api/holidays?year=YYYY` | The calendar of one year. No `year` = this year. Starts the holiday check when it is due. | — | `{ year, holidays, weeklyDaysOff, official, lastCheck, checkedYears, checkError }` | 200, 400 (year not 2000–2099), 423, 500 | `loadHolidays()` |
| `POST /api/holidays/check` | "Провери сега": the holiday check runs now, and the request waits. | Ignored (`{}`) | `{ added, lastCheck }` | 200, 502 (the check failed), 423, 500 | `checkHolidaysNow()` |
| `PUT /api/holidays` | Save the staff days off. | `{ holidays: ['YYYY-MM-DD', …] }` | `{ holidays }` (no doubles, in date order) | 200, 400, 423, 500 | `saveHolidays()` |

Notes on the bodies:

- The checks are in [`staff/lib/validate.js`](../../staff/lib/validate.js): `checkCustomer()`, `checkTemplate()`, `checkInspectionSettings()`, `checkHolidays()`. The limits are in [08 — Security](08-security.md).
- `PUT /api/template`: a price that is not a valid number changes nothing. `unknownNames` lists the `{{…}}` names that the app does not fill. It is a warning, not an error.
- `PUT /api/inspection-settings`: `checkInspectionSettings()` also gives a `field`, but the route sends only `{ error }`.
- `POST /api/holidays/check` with a good check gives 200. `added` lists the new one-time days off.

### 3.4 Routes with no browser caller

- `GET /api/customers/:id`: no function in `public/scripts.js` calls it. The tests do not call it either.

`GET /api/status` has a second caller in the engine: `askIsOurApp()` in [`staff/lib/port.js`](../../staff/lib/port.js). It sends `Host: localhost:<port>`, so the guard lets it pass.

### 3.5 GET routes that can write the file

A GET should not change data. In this app, these GET routes can write the Excel file:

| Route | Why it can write |
|---|---|
| `GET /api/customers` | `readData()`; the holiday check (`writeHolidayCheck()`) |
| `GET /api/holidays` | `readData()`; the holiday check (`writeHolidayCheck()`) |
| `GET /api/customers/:id` | `readData()` |
| `GET /api/data-problems` | `readData()` |
| `GET /api/template` | `readData()` |
| `GET /api/inspection-settings` | `readData()` |

`readData()` writes when:

- a row got a new ID (`persistNewIds()`);
- an SMS mark waits in `незаписани-sms.json` (`applyPendingSends()`, D30);
- a computed column is old (`refreshComputed()`, D31).

`POST /api/preview-sms/:id` changes no data by itself, but its `loadData()` can write in the same way. `GET /api/status` and `GET /api/data-file` do not read the file.

## 4. Error handler

The last middleware in `createApp()` turns an error into an answer. The stack trace stays in the console. The user sees a Bulgarian message ([specs §6](../../plan/specs.md#6-security-rules)).

| Error | Status | Answer |
|---|---|---|
| `StoreError` with code `LOCKED` | 423 | `{ error, code }` |
| `StoreError`, other codes (`NO_ACCESS`, `MISSING_SHEET`, `MISSING_COLUMN`, `UNREADABLE`) | 500 | `{ error, code }` |
| `SendError` `NOT_FOUND` | 404 | `{ error, code, sentAt }` |
| `SendError` `CALL_ONLY`, `EXPIRED`, `ALREADY_SENT` | 409 | `{ error, code, sentAt }`; `sentAt` is set only for `ALREADY_SENT` |
| `SendError` `NO_KEYS` | 503 | `{ error, code, sentAt }` |
| `SendError` `SEND_FAILED` | 502 | `{ error, code, sentAt }` |
| `SendError` with another code (`NOT_SAVED`) | 500 | `{ error, code, sentAt }` |
| Body is not valid JSON (`entity.parse.failed`) | 400 | `{ error: 'Невалидна заявка.' }` |
| Body over 100 kb (`entity.too.large`) | 413 | `{ error: 'Заявката е твърде голяма.' }` |
| Any other error | 500 | `{ error: 'Възникна грешка. Вижте черния прозорец на програмата.' }`; the error goes to the console |

Answers that do not come from the error handler:

| Source | Status | Answer |
|---|---|---|
| `apiGuard`: foreign `Host` or foreign `Origin` | 403 | `{ error: 'Заявката е отказана.' }` |
| `apiGuard`: a write that is not `application/json` | 415 | `{ error: 'Невалидна заявка.' }` |
| A route: unknown customer ID | 404 | `{ error: 'Клиентът не е намерен. Презаредете страницата.' }` |
| A route: input check failed | 400 | `{ error }` from `lib/validate.js` |
| `POST /api/customers/:id/called`: refused | 409 | `{ error, code }` from `CALL_BLOCKS` |
| `POST /api/holidays/check`: check failed | 502 | `{ error }` |
| `POST /api/data-file/open-folder`: failed | 500 | `{ error }` |
| Unknown `/api` address | 404 | `{ error: 'Невалидна заявка.' }` |

## 5. The browser side

All calls go through `api(method, path, body)` in [`staff/public/scripts.js`](../../staff/public/scripts.js) ([specs §8](../../plan/specs.md#8-code-rules)):

- A call that is not a GET sends `Content-Type: application/json` and a JSON body (`{}` when there is none). The guard refuses a write of another type.
- `serverFetch()` sets the server state. A fetch that fails gives the error "Сървърът е спрян…".
- `readReply()` reads the JSON answer. When `res.ok` is false, it throws the `error` text of the server. The page shows that text in a toast or a banner.

`checkServer()` calls `/api/status` with `serverFetch()` directly, with `cache: 'no-store'` and a 4-second timeout.
