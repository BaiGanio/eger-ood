# 08 — Security of the staff app

This document describes how the staff app protects the customer data and the SMS account. The rules are in [specs §6](../../plan/specs.md#6-security-rules). This document explains them and shows where the code is. If this document and `plan/specs.md` disagree, `plan/specs.md` wins.

Related documents: [04 — Data model](04-data-model.md), [06 — Runtime flows](06-runtime-flows.md), [07 — HTTP API](07-http-api.md).

## 1. Threat model in short

- **One user.** The staff use the app on one PC. There is no login.
- **One client.** The only client of the server is the dashboard page in the browser of that PC (`staff/public/`).
- **The threat is other web pages.** A web page that is open in the same browser can send requests to `http://localhost:3000`. It must not read the customers and must not start an SMS (paid). Two attacks:
  - **CSRF:** a foreign page sends a form or a `fetch()` to the local server.
  - **DNS rebinding:** a foreign name (for example `evil.example`) points to `127.0.0.1`. Then the browser treats the local server as part of the foreign site.
- **Customer text is untrusted.** The staff type names and addresses, and the Excel file can hold any text. That text must never run as code in the page.
- **The repo is public** (D2). No secret and no real data goes into git.

The guard does not stop other programs on the same PC. They can read the Excel file directly.

## 2. Network: bind to 127.0.0.1

`server.js` calls `server.listen(port, '127.0.0.1')`. Other computers on the network cannot connect. The port is 3000–3010 (`lib/port.js`), or `PORT` from the environment first.

## 3. Request guard

[`staff/lib/guard.js`](../../staff/lib/guard.js) has the guard. `app.js` puts `apiGuard` on `/api`, before the body parser.

`refusalOf({ method, host, origin, contentType }, port)` is a pure function. It gives `null` (good) or the reason:

| Check | Good value | Reason | Status |
|---|---|---|---|
| `Host` header | `localhost:<port>` or `127.0.0.1:<port>` (the port the server listens on, `req.socket.localPort`). With port 80, also with no port. | `HOST` | 403 |
| `Origin` header | No `Origin`, or `http://localhost:<port>` / `http://127.0.0.1:<port>`. This check is for reads too. | `ORIGIN` | 403 |
| `Content-Type` of `POST`, `PUT`, `PATCH`, `DELETE` | `application/json` (parameters after `;` are ignored) | `CONTENT_TYPE` | 415 |

How this stops the attacks:

- **DNS rebinding:** the browser sends the foreign name in `Host`. The guard refuses it.
- **CSRF with a form:** a plain HTML form cannot send `application/json`. The guard gives 415.
- **CSRF with `fetch()`:** a foreign page that sends JSON needs a CORS preflight first. The server sends no CORS header, so the browser stops the request. A request that has a foreign `Origin` gets 403 anyway.
- **No CORS:** the app has no `cors` package and sends no `Access-Control-*` header. The dashboard and the API have the same origin, so CORS is not necessary.

The guard logs each refusal: `[GUARD] Refused <method> <path>: <reason>`.

The tests are in [`staff/test/server.test.js`](../../staff/test/server.test.js) (foreign `Host`, foreign `Origin` on a read and a write, form and text types, no CORS header).

## 4. Content Security Policy and the browser code

`securityHeaders` in `lib/guard.js` sets these headers on each answer (the page and the API):

```
Content-Security-Policy:
  default-src 'self';
  script-src 'self' https://cdn.jsdelivr.net;
  style-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://fonts.googleapis.com;
  font-src 'self' https://cdn.jsdelivr.net https://fonts.gstatic.com;
  img-src 'self' data:;
  connect-src 'self';
  object-src 'none';
  base-uri 'self';
  form-action 'self';
  frame-ancestors 'none'
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
```

`script-src` has no `'unsafe-inline'`. So an inline script or an inline handler (`onclick="…"`) does not run. Text from a customer row can then never run as code. `frame-ancestors 'none'`: no other page can show the dashboard in a frame. `connect-src 'self'`: the page can send requests only to its own server.

The browser code complies in these ways:

- **Module script.** `index.html` loads `<script type="module" src="scripts.js">`. The help pages load `js/help-nav.js` the same way. There is no inline script.
- **`data-action` delegation.** A button has `data-action="<name>"` and at most one `data-arg`. One click listener on the document finds the closest `[data-action]` element.
- **`ACTIONS` whitelist.** The listener runs only a function that is an own key of the `ACTIONS` object (`Object.hasOwn`). A name from the page cannot call another function.
- **Only the ID in the button.** A button holds only the customer ID (through `escHtml()`). For example, `deleteCustomer()` reads the name from the `customers` list, not from the button.
- **`escHtml()`.** All customer text that goes into `innerHTML` goes through `escHtml()`. It escapes `&`, `<`, `>`, `"` and `'`. Text that goes into `textContent` needs no escape.
- **No `confirm()`, `alert()` or `prompt()`.** A yes / no question uses `ask()` in `scripts.js`, with a native `<dialog>` ([specs §8](../../plan/specs.md#8-code-rules)).

Tests that keep these rules:

- [`staff/test/public.test.js`](../../staff/test/public.test.js) reads every `.html`, `.css`, `.js` and `.svg` file in `public/`. It fails on an inline handler (`on…=`), on `confirm(`, `alert(` or `prompt(`, on an empty `catch` block, and on the SMS price written in the browser code.
- `staff/test/server.test.js` checks the headers (`script-src` with no `unsafe-inline`, `nosniff`, no `x-powered-by`), checks that the page has no inline script and no inline handler, and checks that only `public/` is served.

## 5. Input checks

[`staff/lib/validate.js`](../../staff/lib/validate.js) has pure functions. Each one takes only the fields it knows and ignores all others. It gives `{ value }` or `{ error }` with a Bulgarian text.

| Input | Function | Rules and limits |
|---|---|---|
| Body size | `express.json` in `app.js` | 100 kb. More gives 413. |
| Customer text fields | `checkCustomer()` | Strings only. Trimmed. Longest: `name` 100, `phone` 20, `address` 200, `carModel` 100, `carPlate` 20, `lastServiceDate` 10. |
| Required customer fields | `checkCustomer()` | `name`, `phone`, `carModel`, `carPlate`, `lastServiceDate`. |
| Phone | `PHONE` | `^\+[1-9]\d{7,14}$` after spaces and dashes are removed. One rule for a request and for an Excel row. |
| Inspection date | `checkCustomer()` | A real `YYYY-MM-DD` date. Not in the future, when the date changes. |
| Plate | `checkCustomer()`, `samePlateCustomer()` | `normalizePlate()`. No plate of another customer (`plateKey()`, D28). |
| `vehicleType`, `contactBy` | `checkCustomer()` | One of `VEHICLE_TYPES` / `CONTACT_WAYS` in `lib/reminders.js`. |
| `isNew` | `checkCustomer()` | Boolean. |
| SMS template | `checkTemplate()` | A string, not empty, 500 characters at most (`TEMPLATE_MAX`). Unknown `{{…}}` names are a warning. |
| Shop name | `checkTemplate()` | A string with no line break. 40 characters at most after trim (`BUSINESS_NAME_MAX`, D35). |
| SMS price | `checkTemplate()` | A number from 0 to 100. Another value changes nothing. |
| Staff days off | `checkHolidays()` | An array of 500 dates at most (`HOLIDAYS_MAX`). Each one a real date. |
| Inspection rules | `checkInspectionSettings()` | A list for each type and "Нов". 1 to 21 rules (`RULES_MAX` + 1). Months: whole number 1–60. One rule with `from: null`. Other `from` values are real dates, no two the same. |
| Reminder days | `checkInspectionSettings()` | Whole number 1–60. |
| Year in `GET /api/holidays` | `app.js` | Whole number 2000–2099. |
| Customer ID in the path | `app.js` | Not checked. It is only compared with the IDs in the file. |

A request cannot change the customer ID or the SMS mark. `PUT` merges only the checked fields into the saved customer.

## 6. Secrets

- **Where the keys live.** The Twilio keys are `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER`. They live in `настройки.env` in the data folder (staff PC) or in `staff/.env` (developer). `envFiles()` in `lib/paths.js` gives both paths. `server.js` loads them with dotenv. The first file wins. The built app unpacks into a temp folder, so the keys of the staff PC must be in the data folder (D35).
- **Not in git.** `.gitignore` has `.env`, `.env.*` and `*.env`, but keeps `.env.example`. [`staff/.env.example`](../../staff/.env.example) has empty values.
- **Never to the browser.** No route gives a key. `GET /api/status` gives only `smsMode`: `live` or `off` (`smsMode()` in `lib/sms.js`). The answer of a send has the message SID of Twilio, not a key.
- **Logs.** A good send logs `[SMS] Sent to customer <id>, SID <sid>`. It never logs the phone with the text. At start, `server.js` logs the paths of the key files, not their content. A failed send logs the customer ID and the error text of Twilio.
- **No keys = no SMS.** With no keys the send is refused with `NO_KEYS` (503), and the dashboard shows a banner. There is no simulated send.

## 7. "Отвори папката"

`POST /api/data-file/open-folder` opens the data folder in the file manager (D29). [`staff/lib/folder.js`](../../staff/lib/folder.js) does it:

- The request gives no path. `openDataFolder()` always uses `dataDir()`.
- `openFolderCommand()` picks a fixed program: `explorer.exe` (Windows), `open` (Mac), `xdg-open` (Linux).
- `execFile()` runs the program with the path as one argument. There is no shell, so a special character in the path cannot run a command.
- Explorer ends with code 1 also when the window opens. So on Windows only a start that failed is an error.

`openBrowser()` in `server.js` uses `execSync()` with a shell. Its only input is `http://localhost:<port>`, and the port is a whole number from `candidatePorts()`.

## 8. Public repo rules (D2)

- The repo is public. No secret and no real customer data goes into git, ever.
- `.gitignore` has `staff/data/`, `backups/`, `*.xlsx`, the Excel lock file `~$*` and the temp file `*.xlsx.*.tmp`.
- The private notes (`dev-notes/`, `plan/01-dev-notes/`) are git-ignored.
- Test data comes only from `staff/tools/make-test-data.js` (invented customers, specs §9).
- A real send test uses the phone of the owner and short English words only.

## 9. Known gaps

1. **CDN files have no `integrity` attribute.** `index.html` loads Bootstrap CSS, Bootstrap Icons CSS and the Bootstrap JS bundle from `cdn.jsdelivr.net` with no `integrity` (Subresource Integrity) attribute. The CSP allows that host for scripts. If the CDN gives a changed file, it runs in the page. The Google Fonts CSS also has no `integrity` attribute. The help pages load the same CSS files.
2. **`style-src 'unsafe-inline'`.** The CSP allows inline styles, because Bootstrap sets inline styles and the page has `style="…"` attributes. An injected style cannot run a script, but it can change the look of the page. The specs allow this ([specs §6](../../plan/specs.md#6-security-rules), "Output").
3. **A GET with no `Origin` passes the guard.** A browser does not always send `Origin` on a GET (for example for an image tag of a foreign page). The guard lets such a request pass when `Host` is good. The foreign page cannot read the answer. But a GET can make the server read and write the file (see [07 — HTTP API](07-http-api.md), "GET routes that can write the file"), and `GET /api/customers` can start the holiday check.

## 10. Links to the rules

- [specs §6](../../plan/specs.md#6-security-rules): security rules.
- [specs D2](../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner): the repo is public.
- [specs D29](../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner): "Отвори папката" opens only the data folder.
