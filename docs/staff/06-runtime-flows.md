# 06 — Runtime flows

This document shows what happens at run time in the staff app. Each flow has a sequence diagram and short notes. The notes name the error paths too.

The rules are in [`plan/specs.md`](../../plan/specs.md). The data file is in [04 — Data model](04-data-model.md). The routes are in [07 — HTTP API](07-http-api.md). The guard is in [08 — Security](08-security.md).

Files in the flows:

- [`staff/server.js`](../../staff/server.js): start only.
- [`staff/app.js`](../../staff/app.js): routes (`createApp()`).
- [`staff/lib/store.js`](../../staff/lib/store.js): the Excel file.
- [`staff/lib/reminders.js`](../../staff/lib/reminders.js): status and send rules.
- [`staff/lib/sms.js`](../../staff/lib/sms.js): SMS text and Twilio send.
- [`staff/lib/holiday-check.js`](../../staff/lib/holiday-check.js): the internet check of the official days off.
- [`staff/lib/port.js`](../../staff/lib/port.js): the port at start.
- [`staff/public/scripts.js`](../../staff/public/scripts.js): the dashboard in the browser.

## (a) App start

```mermaid
sequenceDiagram
    participant OS as Staff double-click
    participant S as server.js
    participant P as lib/paths.js
    participant ST as lib/store.js
    participant PT as lib/port.js
    participant OLD as App that runs already
    participant BR as Browser

    OS->>S: node server.js
    S->>S: process.on uncaughtException and unhandledRejection
    S->>P: envFiles()
    P-->>S: [data folder/настройки.env, staff/.env]
    S->>S: dotenv.config with both files (first file wins)
    S->>S: await import app.js and lib/store.js
    S->>S: http.createServer(createApp with autoHolidayCheck true)
    S->>ST: ensureDataFile()
    ST-->>S: file path, created yes or no
    S->>S: log [INIT] data file and key file paths
    S->>PT: choosePort(candidatePorts(PORT))
    loop each port: PORT first, then 3000 to 3010
        PT->>S: listen(port) on 127.0.0.1
        alt port is free
            S-->>PT: listening
        else EADDRINUSE
            PT->>OLD: askIsOurApp: GET /api/status, Host localhost:port
            OLD-->>PT: app is eger-staff, or no answer
        end
    end
    PT-->>S: port and running flag
    alt running is true (second start)
        S->>BR: openBrowser(http://localhost:port)
        S->>S: process.exit(0) after 3 s
    else new server
        S->>S: print the box with the address
        S->>BR: openBrowser(http://localhost:port)
    end
```

Notes:

- The crash handlers come first. They print the error and wait for Enter (`waitForEnter(1)`), so the staff can read the error in the window.
- The Twilio keys load before `app.js` loads. So `server.js` imports `app.js` and `lib/store.js` with a dynamic `import()`. dotenv does not overwrite a value that is set, so `настройки.env` in the data folder wins over `staff/.env`. A missing key file is no error: no keys = no SMS.
- `ensureDataFile()` makes an empty file with all sheets on the first run. If it fails, `server.js` prints the path and throws the error again.
- `choosePort()`: a busy port where our app answers `/api/status` with `app: 'eger-staff'` (`APP_ID`) means "the app runs already". A busy port with another program goes to the next port. Another listen error stops the start.
- All ports busy with other programs: the window says "Портовете 3000–3010 са заети…" and waits for Enter.
- `openBrowser()` runs `start` (Windows), `open` (Mac) or `xdg-open` (Linux). If that fails, the window shows the address for a manual open.
- The start does not run the holiday check. See flow (f).

## (b) Page load and the 5-second tick

```mermaid
sequenceDiagram
    participant B as Browser scripts.js
    participant A as app.js
    participant HC as lib/holiday-check.js
    participant ST as lib/store.js
    participant R as lib/reminders.js

    B->>B: DOMContentLoaded, one click listener for data-action
    B->>B: init(): showInspectionSettings with defaults
    par init() loads in parallel
        B->>A: GET /api/customers
    and template
        B->>A: GET /api/template
    and calendar
        B->>A: GET /api/holidays?year=Y
    and file path
        B->>A: GET /api/data-file
    and inspection times
        B->>A: GET /api/inspection-settings
    and server state
        B->>A: GET /api/status (checkServer)
    end
    A->>HC: checkWhenDue(): checkHolidaysInBackground, no wait
    A->>ST: loadData() calls readData()
    ST->>ST: ensureDataFile, loadWorkbook, parse
    opt rows got new IDs
        ST->>ST: persistNewIds()
    end
    ST->>ST: applyPendingSends()
    opt computed columns are old
        ST->>ST: refreshComputed() in the write queue
    end
    ST-->>A: data
    A->>R: withComputed() for each customer
    A-->>B: 200 JSON data
    B->>B: refresh(): table and cards
    B->>A: GET /api/data-problems
    A->>ST: readData()
    A-->>B: problems, banner if any
    loop every 5 s, and on window focus
        B->>A: GET /api/status (tick, checkServer)
        A-->>B: app and smsMode
        B->>B: banner sms-off if smsMode is not live
        B->>B: reloadOnNewDay(): a new date loads the customers again
    end
```

Notes:

- `GET /api/template`, `GET /api/holidays` and `GET /api/inspection-settings` each call `readData()` too. So one page load reads the file at least five times. `GET /api/holidays` also calls `checkWhenDue()`.
- `readData()` can write the file: new IDs, SMS marks that wait (D30), old computed columns (D31). So the first page load of a day saves the file one time.
- An error of `GET /api/customers` (for example `LOCKED` or `MISSING_COLUMN`) shows the banner "data-error" with the server text, and a red toast.
- `serverFetch()`: a fetch that fails sets the server state to "down": red box in the menu and the banner "server-down". When the server answers again, the page shows a toast and runs `init()` again.
- `reloadOnNewDay()` loads the customers again when the date of the computer is not the date of the last load. A page that stays open over midnight then shows the statuses of the new day.
- The browser slows down timers in a hidden tab. A `focus` event runs `tick()` at once.

## (c) Add or edit a customer

```mermaid
sequenceDiagram
    participant B as Browser saveCustomer()
    participant A as app.js
    participant V as lib/validate.js
    participant R as lib/reminders.js
    participant ST as lib/store.js

    B->>B: check required fields
    opt "Нов" car with a new date
        B->>B: ask(): was it the first inspection? Yes clears isNew
    end
    opt phone starts with 0
        B->>B: ask(): change to +359...?
    end
    alt new customer
        B->>A: POST /api/customers (JSON)
    else edit
        B->>A: PUT /api/customers/:id (JSON)
    end
    A->>ST: loadData() (readData and withComputed)
    A->>V: checkCustomer(body, existing, today, customers)
    V->>V: field list, lengths, phone, date, samePlateCustomer()
    alt error
        A-->>B: 400 with the Bulgarian text
    else POST
        A->>ST: generateId()
        A->>R: withComputed(new customer)
    else PUT
        A->>R: new lastServiceDate: startNewCycle()
        A->>R: new phone: startNewSend()
        A->>R: withComputed(merged)
    end
    A->>ST: writeData(data)
    ST->>ST: oneAtATime queue, then writeDataNow()
    ST->>ST: ensureDataFile, assertWritable, loadWorkbook
    ST->>ST: add missing sheets, parse
    ST->>ST: applyCustomers, applySettings, applyHolidays, applyOfficialHolidays if changed
    ST->>ST: backupOncePerDay, saveWorkbook (temp file and rename)
    ST-->>A: saved
    A-->>B: 201 customer (POST) or 200 customer (PUT)
    B->>B: update the list, close the form, toast
```

Notes:

- `checkCustomer()` takes only the known fields. For an edit, a field that the body does not have keeps its saved value. The ID and the SMS mark never come from the body.
- A plate of another customer gives 400 with the name of that customer (D28). An inspection date in the future gives 400, but only when the date changed.
- `startNewCycle()` clears `smsSentAt` and `calledAt`: a new inspection starts a new cycle (D26). `startNewSend()` clears them for a new phone number (specs §5).
- PUT with an unknown ID gives 404.
- Excel has the file open: `assertWritable()` throws `LOCKED`. The answer is 423 with "Затворете файла в Excel…". Nothing is saved. The page shows the text in a red toast.
- The route reads the data before the queue. `writeDataNow()` then writes the customer list of that read.

## (d) Send an SMS

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as app.js
    participant SM as lib/sms.js
    participant R as lib/reminders.js
    participant ST as lib/store.js
    participant TW as Twilio API

    B->>A: POST /api/preview-sms/:id (previewSms)
    A->>ST: loadData()
    A->>SM: buildSmsText(template, customer, businessName)
    A-->>B: body, measure, pricePerSegment
    B->>B: show the preview window
    B->>A: POST /api/customers/:id/send-sms (confirmSend)
    A->>SM: sendReminder(id)
    SM->>ST: readData()
    SM->>R: withComputed, sendBlock()
    alt CALL_ONLY, EXPIRED or ALREADY_SENT
        SM-->>A: SendError
        A-->>B: 409
    else smsMode() is off
        SM-->>A: SendError NO_KEYS
        A-->>B: 503
    end
    SM->>ST: assertWritable() BEFORE the send
    alt Excel has the file
        ST-->>A: StoreError LOCKED, no SMS sent
        A-->>B: 423
    end
    SM->>TW: deliver(): messages.create
    alt Twilio error
        SM-->>A: SendError SEND_FAILED
        A-->>B: 502
    end
    TW-->>SM: message SID
    SM->>SM: log customer ID and SID only
    SM->>R: markSent(customer, sentAt)
    loop saveWithRetry: up to 4 tries, 1 s between
        SM->>ST: writeData(data)
    end
    alt all 4 tries failed
        SM->>ST: addPendingSend(id, sentAt)
        alt the small file cannot be written
            SM-->>A: SendError NOT_SAVED
            A-->>B: 500
        end
    end
    SM-->>A: customer, sid, savedLater
    A-->>B: 200 success, customer, sid, savedLater
```

Notes:

- The preview changes no data, but it is a POST. Its `loadData()` can still write the file, as every read can.
- An unknown ID gives `NOT_FOUND` (404).
- `sendBlock()` in `lib/reminders.js` gives the reason for a refusal: a call customer (`CALL_ONLY`), an expiry date in the past (`EXPIRED`), an SMS or a call in this cycle (`ALREADY_SENT`, with `sentAt`). See D21 and D34.
- `smsMode()` is `live` only with all three Twilio values and no placeholder SID. There is no simulated send (specs §5).
- The lock check comes before the send, because a sent SMS is paid ([specs §7](../../plan/specs.md#7-data-safety-rules-excel)).
- `savedLater: true`: the SMS went out, and the mark waits in `незаписани-sms.json` (D30). The page shows a yellow toast: close Excel. The next `readData()` writes the mark.
- `NOT_SAVED`: the SMS went out, and the mark is not saved anywhere. The text says: do not send a second time.
- After any error, the page loads the customers again (`loadCustomers()`), because the file can hold more than the page shows.

## (e) Mark a call

```mermaid
sequenceDiagram
    participant B as Browser markCalled()
    participant A as app.js
    participant R as lib/reminders.js
    participant ST as lib/store.js

    B->>B: ask(): did you call this customer?
    B->>A: POST /api/customers/:id/called
    A->>ST: loadData()
    alt unknown ID
        A-->>B: 404
    end
    A->>R: callBlock(customer, today, data)
    alt SMS_ONLY, EXPIRED or ALREADY_SENT
        A-->>B: 409 error and code
    end
    A->>R: markCalled(customer, localDateTimeText())
    A->>R: withComputed()
    A->>ST: writeData(data)
    alt Excel has the file
        ST-->>A: StoreError LOCKED
        A-->>B: 423
    else saved
        A-->>B: 200 success and customer
    end
```

Notes:

- `callBlock()` refuses a call mark for an SMS customer (`SMS_ONLY`), after the expiry date (`EXPIRED`), and after an SMS or a call in this cycle (`ALREADY_SENT`). The texts are in `CALL_BLOCKS` in `app.js`.
- There is no retry and no wait file. A call costs nothing. With the file open in Excel the mark is refused, and the staff click again after they close Excel (D34).
- On an error, the page shows a red toast and loads the customers again.

## (f) Holiday check

```mermaid
sequenceDiagram
    participant B as Browser
    participant A as app.js
    participant HC as lib/holiday-check.js
    participant ST as lib/store.js
    participant API as Nager.Date API

    alt page load
        B->>A: GET /api/customers or GET /api/holidays
        A->>HC: checkWhenDue(): checkHolidaysInBackground(), no wait
    else button "Провери сега"
        B->>A: POST /api/holidays/check
        A->>HC: runHolidayCheck with force true, wait
    end
    HC->>HC: a check runs already? Give the same promise
    HC->>ST: readData()
    alt not forced and checkIsDue is false (under 30 days)
        HC-->>A: status fresh
    else not forced and the last failure is under 1 h old
        HC-->>A: status failed, no request
    end
    par this year and the next year
        HC->>API: GET /api/v3/PublicHolidays/YEAR/BG (8 s timeout)
    end
    alt no internet or a bad answer
        HC->>HC: fail(): keep the message and the time
        HC-->>A: status failed
        A-->>B: 502 (only for "Провери сега")
    else good answer
        HC->>HC: fetchYear keeps type Public, checks the dates
        HC->>HC: mergeChecked(old list, years, fresh)
        HC->>ST: writeHolidayCheck(list, today) in the write queue
        alt Excel has the file
            ST-->>HC: StoreError, so fail()
        else saved
            HC-->>A: status updated, added days
            A-->>B: added, lastCheck (only for "Провери сега")
        end
    end
```

Notes:

- `checkIsDue()` is true when there was no good check, or the last good check is 30 days old or more (`CHECK_EVERY_DAYS`). The date of the last good check is the setting "Последна проверка на празниците".
- After a failure, a page load does not try again for 1 hour (`RETRY_AFTER_MS`). "Провери сега" (`force`) always tries. The failure state is in memory only. `lastCheckError()` gives its text to `GET /api/holidays` (`checkError`), and the calendar shows it.
- Only the year and the country code go out. No customer data (D25).
- `writeHolidayCheck()` writes only the sheet "Официални празници" and the check date. It does not touch the customers.
- "New" days in the answer (`added`) are days that neither the law (`legalHolidays()`) nor the last check knew. The page shows them in a toast, and how many reminders moved.
- In the background, an error that is not a `StoreError` goes to the console. It does not reach the page.

**Where the check starts.** The comments in `lib/holiday-check.js` and the text of D25 say "when the app starts or the page loads". The code does not run a check at start. `server.js` only gives `autoHolidayCheck: true` to `createApp()`. The automatic check then runs only from `GET /api/customers` and `GET /api/holidays`. In practice the start opens the browser, and the first page load starts the check. If no page loads, no check runs. Also, `runCheck()` reads the whole file (`readData()`) before it decides that the check is not due. So each call of these two routes reads the file one more time.
