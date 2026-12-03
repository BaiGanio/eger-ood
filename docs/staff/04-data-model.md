# 04 — Data model: the Excel file

This document describes the data of the staff app. The data lives in one Excel file, `клиенти.xlsx`. The staff can edit the file by hand ([specs D5](../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)).

The only code that reads or writes the file is [`staff/lib/store.js`](../../staff/lib/store.js). The folder and the file names come from [`staff/lib/paths.js`](../../staff/lib/paths.js). The rules for the file are in [specs §7](../../plan/specs.md#7-data-safety-rules-excel). This document explains them. If this document and `plan/specs.md` disagree, `plan/specs.md` wins.

Related documents: [06 — Runtime flows](06-runtime-flows.md), [07 — HTTP API](07-http-api.md), [08 — Security](08-security.md).

## 1. The workbook

The workbook has four sheets. Their names are in `SHEETS` in `store.js`.

| Key in `SHEETS` | Sheet name | Who writes it | Missing sheet |
|---|---|---|---|
| `customers` | "Клиенти" | Staff (dashboard or Excel) and the app | The read stops with `MISSING_SHEET`. |
| `settings` | "Настройки" | Staff (dashboard or Excel) and the app | The app uses the defaults. The next write adds the sheet. |
| `holidays` | "Почивни дни" | Staff (dashboard calendar or Excel) | No staff days off. The next write adds the sheet. |
| `officialHolidays` | "Официални празници" | The app only (holiday check) | Empty list. The next write adds the sheet. |

When there is no file, `ensureDataFile()` makes a new one with all four sheets (`newWorkbook()`). Row 1 of each sheet is a bold header row, and it is frozen.

```mermaid
erDiagram
    CUSTOMERS {
        string id PK "ID (grey)"
        string name "Име"
        string phone "Телефон, text"
        string address "Адрес"
        string carModel "Автомобил"
        string carPlate UK "Рег. номер, one row per plate"
        date lastServiceDate "Последен преглед"
        datetime smsSentAt "SMS изпратен на (grey)"
        string vehicleType "Вид, optional"
        string isNew "Нов, optional"
        string contactBy "Известяване, optional"
        datetime calledAt "Обаждане на (grey, optional)"
        date nextServiceDate "Следващ преглед (computed)"
        date nextReminderDate "Напомняне на (computed)"
        string status "Статус (computed)"
    }
    SETTINGS {
        string key "Настройка"
        string value "Стойност"
    }
    STAFF_DAYS_OFF {
        date date "Дата"
    }
    OFFICIAL_HOLIDAYS {
        date date "Дата (grey)"
        string name "Име (grey)"
    }
    PENDING_SENDS {
        string id FK "file незаписани-sms.json"
        datetime sentAt "time of the SMS"
    }
    SETTINGS ||--o{ CUSTOMERS : "rules for the computed columns"
    STAFF_DAYS_OFF }o--o{ CUSTOMERS : "move the reminder day"
    OFFICIAL_HOLIDAYS }o--o{ CUSTOMERS : "move the reminder day"
    PENDING_SENDS }o--|| CUSTOMERS : "SMS mark that waits"
```

The sheets have no real keys between them. The lines in the diagram show which data the app uses to compute a customer row. `PENDING_SENDS` is not a sheet. It is a small JSON file in the data folder (see section 9).

## 2. Sheet "Клиенти"

### 2.1 Columns

The columns are in `CUSTOMER_COLUMNS` in `store.js`. Each column has a field name (the name in the code) and a header (the text in row 1).

Groups:

- **Required:** the column must be in the file. If a required column is missing, the read stops with `MISSING_COLUMN`. The message names the column.
- **Optional:** an old file can be without the column. An empty cell gives the default. The app adds the column (specs D33, D34).
- **Computed:** a copy of what the dashboard shows (specs D31). The app writes it. The app never reads it as data.
- **App-only (grey):** the column has a grey fill. It tells the staff: do not type here.

| Header | Field | Group | Format in the file | Who writes it | Read rule |
|---|---|---|---|---|---|
| "ID" | `id` | Required, app-only (grey) | Text: `c` + 10 hex digits | The app (`generateId()`) | An empty cell or a copy of an ID above gets a new ID (section 5). |
| "Име" | `name` | Required | Text | Staff | Empty = bad row. |
| "Телефон" | `phone` | Required | Text column (`numFmt: '@'`), E.164, for example `+359881234567` | Staff | Spaces and dashes are removed. It must match `PHONE` in `lib/validate.js`. Else bad row. |
| "Адрес" | `address` | Required column. The value can be empty. | Text | Staff | No check. |
| "Автомобил" | `carModel` | Required | Text | Staff | Empty = bad row. |
| "Рег. номер" | `carPlate` | Required | Text | Staff | `normalizePlate()`: no spaces, capital letters. Empty = bad row. A plate of a row above = bad row (D28). |
| "Последен преглед" | `lastServiceDate` | Required | Date cell, `dd.mm.yyyy` | Staff | A date cell, `YYYY-MM-DD` text, or `D.M.YYYY` / `D/M/YYYY` text. Empty or not a real date = bad row. |
| "SMS изпратен на" | `smsSentAt` | Required column, app-only (grey). The value can be empty. | Date-time cell, `dd.mm.yyyy hh:mm` | The app: SMS send. Cleared by a new inspection date or a new phone (dashboard). | Not a date-time = bad row. |
| "Вид" | `vehicleType` | Optional | A word of `VEHICLE_NAMES` | Staff | Empty = "Лек автомобил". Unknown word = bad row. |
| "Нов" | `isNew` | Optional | "Да" or empty | Staff | "Да", "Не" or empty. Another word = bad row. The app writes "Да" or an empty cell, never "Не". |
| "Известяване" | `contactBy` | Optional | A word of `CONTACT_NAMES` | Staff | Empty = "SMS". Unknown word = bad row. |
| "Обаждане на" | `calledAt` | Optional, app-only (grey) | Date-time cell, `dd.mm.yyyy hh:mm` | The app: "Обадих се". Cleared like `smsSentAt`. | Not a date-time = bad row. |
| "Следващ преглед" | `nextServiceDate` | Computed (grey) | Date cell, `dd.mm.yyyy` | The app only | Never read as data. |
| "Напомняне на" | `nextReminderDate` | Computed (grey) | Date cell, `dd.mm.yyyy` | The app only | Never read as data. |
| "Статус" | `status` | Computed (grey) | A word of `STATUS_NAMES`, or "Обадено" | The app only | Never read as data. |

"Required" applies to the column. For the value, a row needs "Име", "Телефон", "Автомобил", "Рег. номер" and "Последен преглед" (`readCustomerRow()`).

### 2.2 Columns are found by the header

The app does not use the column position. `findCustomerColumns()` reads row 1 and finds each column by its header text. The compare ignores spaces at the ends and the letter case (`sameText()`). So:

- The staff can move the columns.
- The staff can add their own columns. A write does not change them.
- If two columns have the same header, the first one counts.
- An old column that the app does not know (for example "Активен", specs D19) stays in the file. The app ignores it.

An old file has no optional and no computed columns. `addMissingColumns()` adds them after the last column in use. A read adds them too, because the computed columns are then "old" (section 2.5).

### 2.3 Words in the file

The file holds Bulgarian words for the fixed values. The code holds English keys. The maps are in `store.js`. The read compares the words with no letter case.

| Map | Key in the code | Word in the file |
|---|---|---|
| `VEHICLE_NAMES` | `car` | "Лек автомобил" |
| | `jeep` | "Джип" |
| | `bus` | "Автобус" |
| | `electric` | "Електромобил" |
| | `truck` | "Камион" |
| | `tractor` | "Трактор" |
| `NEW_NAMES` | `true` | "Да" |
| | `false` | "Не" (read only) |
| `CONTACT_NAMES` | `sms` | "SMS" |
| | `call` | "Обаждане" |
| `STATUS_NAMES` | `overdue` | "Просрочен" |
| | `sent` | "Изпратен" |
| | `due` | "За днес" |
| | `pending` | "Очаква" |

`statusName()` writes "Обадено" in place of "Изпратен" when the customer got a call and no SMS in this cycle (specs D34).

### 2.4 Bad rows and problems

The read never crashes on a bad row ([specs §7](../../plan/specs.md#7-data-safety-rules-excel)). `readCustomerRow()` checks one row. It gives `{ customer }` or `{ reasons }`. A row with reasons does not load. It goes into the `problems` list:

```js
{ sheet: 'Клиенти', row: 12, reason: 'липсва име; невалидна дата на последен преглед' }
```

The dashboard shows the list in a banner (`GET /api/data-problems`).

Rules:

- A row with no value in all required columns is an empty row. It is skipped with no report. The computed cells do not count.
- A bad row stays in the file. A write does not change it, because the write finds rows by ID, and a bad row has no loaded ID.
- A second row with the plate of a row above is a bad row (D28). The compare uses `plateKey()` from `lib/validate.js`: no spaces, capital letters, and a Cyrillic letter counts as its Latin twin.
- A future "Последен преглед" in the file is not a problem. Only a request cannot set one.

Other sheets:

- "Настройки": a bad value is not a skipped row. The app uses the default value. The problem has `usesDefault: true`, and the banner says that a default is in use.
- "Почивни дни": a cell that is not a date gives the reason "невалидна дата". The row is skipped.
- "Официални празници": a bad row is left out with no report. The next holiday check writes the sheet again.

Some errors stop the whole read. They are `StoreError` objects (section 10):

| Code | When |
|---|---|
| `MISSING_SHEET` | No sheet "Клиенти". |
| `MISSING_COLUMN` | A required column of "Клиенти" is missing. |
| `UNREADABLE` | `exceljs` cannot read the file. The message tells the staff to take a copy from `backups`. |
| `LOCKED` | Excel holds the file (section 10.3). |
| `NO_ACCESS` | The app has no access to the data folder (macOS privacy rules). |

### 2.5 Computed columns

The three computed columns are a copy for the staff (specs D31). They are not data.

- `applyCustomers()` writes them for each customer on each write. A row with a bad "Последен преглед" gets no computed cells.
- `readData()` compares them with the values of today (`computedIsOld()`). If one value is old, `refreshComputed()` writes them again. Reasons: a new day, a hand edit in Excel, a new day off, a missing column.
- `refreshComputed()` loads the file fresh inside the write queue. It never fails a read. With the file open in Excel, the columns stay old until the next read with a free file.

## 3. The customer object in memory

`readCustomerRow()` makes this object from one row:

| Field | Type | Notes |
|---|---|---|
| `id` | string | `c` + 10 hex digits. |
| `name` | string | |
| `phone` | string | E.164, no spaces. |
| `address` | string | Can be empty. |
| `carModel` | string | |
| `carPlate` | string | `normalizePlate()` form. |
| `lastServiceDate` | string | `YYYY-MM-DD`. For a "Нов" car: the first registration (D37). |
| `smsSentAt` | string or null | `YYYY-MM-DDTHH:mm:ss`, local clock time. |
| `vehicleType` | string | A key of `VEHICLE_NAMES`. Default `car`. |
| `contactBy` | string | `sms` or `call`. Default `sms`. |
| `isNew` | boolean | Default `false`. |
| `calledAt` | string or null | Same format as `smsSentAt`. |

`withComputed()` in [`staff/lib/reminders.js`](../../staff/lib/reminders.js) adds the computed fields. The routes in `app.js` send this form to the browser:

| Field | Type | Notes |
|---|---|---|
| `nextServiceDate` | string | `YYYY-MM-DD`. Last inspection + the months of the rule (D6, D37). |
| `nextReminderDate` | string | `YYYY-MM-DD`. The expiry − the reminder days, moved earlier to a work day (D7). |
| `status` | string | `overdue`, `sent`, `due` or `pending` ([specs §5](../../plan/specs.md#5-date-and-reminder-rules)). |

`withComputed()` also does these things:

- It sets the defaults of `vehicleType`, `contactBy` and `isNew`.
- It sets `smsSentAt` and `calledAt` to `null` when the mark is from an old cycle (a day on or before `lastServiceDate`).

Note: the routes of `app.js` read the data with `withComputed()` and then write the same list. So a save from a dashboard route writes an old-cycle mark as an empty cell.

`readData()` returns the whole data object:

```js
{
  customers,            // the objects above, with no computed fields
  inspectionRules,      // { car: [{ from: null, months: 12 }, { from: '2027-01-01', months: 24 }], ..., new: [...] }
  reminderDaysBefore,   // number
  businessName,         // string
  smsTemplate,          // string
  smsPricePerSegment,   // number
  weeklyDaysOff,        // [0, 1] = Sunday, Monday (Date.getDay() numbers)
  holidays,             // ['YYYY-MM-DD', ...] the staff days off
  officialHolidays,     // [{ date, name }] from the sheet "Официални празници"
  holidayCheckDate,     // 'YYYY-MM-DD' or null
  problems,             // [{ sheet, row, reason, usesDefault? }]
}
```

## 4. Dates in the file

A date in the code is `YYYY-MM-DD` text. A date and time is `YYYY-MM-DDTHH:mm:ss` text, local clock time. [specs §5](../../plan/specs.md#5-date-and-reminder-rules) has the rules.

An Excel cell has no time zone. `exceljs` gives a date cell as a `Date` whose UTC parts are the numbers in the cell. So the cell functions in [`staff/lib/dates.js`](../../staff/lib/dates.js) use UTC parts, and only they do: `excelDateToText()`, `textToExcelDate()`, `excelDateTimeToText()`, `momentToExcelDateTime()`.

## 5. ID rules

- `generateId(taken)` makes `c` + 10 hex digits from 5 random bytes (`crypto.randomBytes`). It tries again while the ID is in `taken`.
- `POST /api/customers` gives a new customer an ID before the save.
- At a read, a row with no ID gets a new ID. A row with the ID of a row above (a copy and paste) also gets a new ID. The first row keeps its ID.
- `persistNewIds()` writes the new IDs into the file at once. Reason: else the row gets another ID on each read, and a click in the dashboard does not find the customer.
- If the file is open in Excel, the new IDs are not saved. A problem with `row: null` tells the staff to close Excel and reload.
- `applyCustomers()` deletes only a row whose ID was in the file before the read. A row that got its ID in the same read is new to the caller, so the caller did not ask to delete it.
- A delete removes the whole row (`spliceRows()`). A column that the staff added moves with its customer.

Note: `persistNewIds()` saves the file directly, not through the write queue `oneAtATime()` (section 10.2).

## 6. Sheet "Настройки"

The sheet has two columns: "Настройка" (the key) and "Стойност" (the value). The keys are in `SETTING_KEYS` in `store.js`. The compare of a key ignores the letter case. A row with an unknown key is ignored. If a key is on two rows, the first row counts. An empty value means "use the default". It is not a problem.

| Key (column A) | Field | Default | Valid value | Bad value |
|---|---|---|---|---|
| "Месеца до следващ преглед: Лек автомобил" | `months:car` | 12 | Whole number 1–60 | Default, problem |
| "Месеца до следващ преглед: Джип" | `months:jeep` | 12 | Whole number 1–60 | Default, problem |
| "Месеца до следващ преглед: Автобус" | `months:bus` | 6 | Whole number 1–60 | Default, problem |
| "Месеца до следващ преглед: Електромобил" | `months:electric` | 12 | Whole number 1–60 | Default, problem |
| "Месеца до следващ преглед: Камион" | `months:truck` | 12 | Whole number 1–60 | Default, problem |
| "Месеца до следващ преглед: Трактор" | `months:tractor` | 12 | Whole number 1–60 | Default, problem |
| "Месеца до следващ преглед: Нов (първи преглед)" | `months:new` | 36 | Whole number 1–60 | Default, problem |
| "Дни от напомнянето до изтичането" | `reminderDaysBefore` | 7 | Whole number 1–60 | Default, problem |
| "Име на фирмата" | `businessName` | empty | Text | No check at read |
| "SMS шаблон" | `smsTemplate` | `DEFAULT_TEMPLATE` | Text | No check at read |
| "Цена за 1 SMS" | `smsPricePerSegment` | 0.1466 (`DEFAULT_PRICE`) | Number ≥ 0, in euro (€). A comma works ("0,1466"). | Default, problem |
| "Почивни дни от седмицата" | `weeklyDaysOff` | "неделя, понеделник" | Bulgarian day names, with `,` or `;` between | Sunday and Monday, problem |
| "Последна проверка на празниците" | `holidayCheckDate` | empty | A date | Read as empty: the app checks again. No problem. |

The month and day limits are `MONTHS_MIN`, `MONTHS_MAX`, `REMINDER_DAYS_MIN`, `REMINDER_DAYS_MAX` in `lib/reminders.js`. The text limits of the template (500) and of the shop name (40) apply only to a request (`lib/validate.js`). The defaults have one home: `store.js` and `lib/reminders.js`.

### 6.1 Dated rule rows

A new law gets its own row (specs D37). The key has the start date:

```
Месеца до следващ преглед: Автобус от 01.01.2027    | 12
```

`RULE_ROW` (a regular expression) finds such a row. `readRuleRow()` checks it:

- The vehicle name must be a name of `RULE_NAMES` (the vehicle types and "Нов (първи преглед)").
- The date must be `ДД.ММ.ГГГГ` and real (`dottedDate()`).
- The months must be a whole number 1–60.
- Two rows for the same type and date are not allowed.

A row with a mistake is not used. It gives a problem with `usesDefault: true`. A rule counts for the inspections on its date or later (`inspectionMonths()` in `lib/reminders.js`).

### 6.2 How a write changes the sheet

`applySettings()` writes a value only when it changed. So a cell with a typing error keeps the text of the staff. A file with no row for a setting gets the row at the next save (an old file shows the new settings). When one dated rule changes, the app deletes all dated rule rows and writes them again at the end.

## 7. Sheet "Почивни дни"

One column, "Дата" (`dd.mm.yyyy`). Each row is one day off of the staff (force majeure, specs D25). The dashboard calendar adds and removes days (`PUT /api/holidays`). A date on two rows loads one time. `applyHolidays()` adds the new dates at the end and deletes the rows of removed dates.

## 8. Sheet "Официални празници"

Two grey columns, "Дата" and "Име". The app owns this sheet. The holiday check ([`staff/lib/holiday-check.js`](../../staff/lib/holiday-check.js)) fills it with the days of the Nager.Date API. `applyOfficialHolidays()` deletes all rows and writes the whole list again. The days of the law are not in this sheet: `lib/holidays.js` computes them on each use (specs D25).

## 9. The data folder

### 9.1 Files

```mermaid
flowchart TD
    D["Data folder<br/>ГТП-Напомняне"] --> X["клиенти.xlsx<br/>the data, 4 sheets"]
    D --> L["~$клиенти.xlsx<br/>lock file, made by Excel"]
    D --> T[".клиенти.xlsx.PID.N.tmp<br/>temp file, only during a save"]
    D --> P["незаписани-sms.json<br/>only while an SMS mark waits"]
    D --> E["настройки.env<br/>Twilio keys, made by the staff"]
    D --> B["backups/"]
    B --> B1["клиенти-YYYY-MM-DD.xlsx<br/>one per day, 30 kept"]
```

| File | Made by | Job |
|---|---|---|
| `клиенти.xlsx` | `ensureDataFile()`, then the staff and the app | The data. |
| `~$клиенти.xlsx` | Excel | Excel makes it while the file is open. The app reads it as "locked" (`lockFile()` in `paths.js`). |
| `.клиенти.xlsx.<pid>.<n>.tmp` | `saveWorkbook()` | The new file before the rename. It is removed on an error. |
| `backups/клиенти-YYYY-MM-DD.xlsx` | `backupOncePerDay()` | A copy of the file before the first write of each day. |
| `незаписани-sms.json` | `addPendingSend()` | SMS marks that wait for a free Excel file (D30). |
| `настройки.env` | The staff (from `staff/.env.example`) | Twilio keys on the staff PC (specs §6). |

### 9.2 Backups

`backupOncePerDay()` runs before each save. It copies the file to `backups/клиенти-<local date>.xlsx` when that copy is not there yet. So the copy is the file as it was before the first write of the day. Then it keeps the 30 newest copies (`KEEP_BACKUPS`) and removes the older ones. Only files with the name form `клиенти-YYYY-MM-DD.xlsx` count. The names are compared in Unicode NFC form, because macOS can give file names in another form. See D27.

### 9.3 `незаписани-sms.json` (specs D30)

An SMS is paid when Twilio takes it. If the save fails after the send, the mark must not get lost.

- The file is a JSON list: `[{ "id": "c0123456789", "sentAt": "2026-12-03T10:15:00" }]`.
- `addPendingSend(id, sentAt)` adds one mark. It replaces a mark of the same customer that is already in the list.
- `readPendingSends()` ignores an entry with no string `id` or `sentAt`. A missing file or a file that is not JSON gives an empty list.
- `applyPendingSends()` runs in each `readData()`. It puts each mark on its customer (only when the mark is newer). So the row shows "Изпратен" and a second SMS is refused.
- Then it tries `writeData()`. If the file is still locked, the marks stay in memory and in the small file. If the save works, or if nothing needs a save, it removes the small file.

### 9.4 Where the data folder is

`dataDir()` in `paths.js` finds the folder. See specs O3 and D35.

```mermaid
flowchart TD
    A{"EGER_DATA_DIR set<br/>and not blank?"} -- yes --> R["path.resolve of the value"]
    A -- no --> P{"Platform is Linux?"}
    P -- no --> DOC["home/Documents"]
    P -- yes --> OLD{"home/Documents has<br/>ГТП-Напомняне/клиенти.xlsx<br/>or ЕГЕР-Сервиз/клиенти.xlsx?"}
    OLD -- yes --> DOC
    OLD -- no --> XDG{"user-dirs.dirs has<br/>XDG_DOCUMENTS_DIR?"}
    XDG -- yes --> XD["that folder,<br/>for example home/Документи"]
    XDG -- no --> DOC
    DOC --> N{"New folder has no data file<br/>and ЕГЕР-Сервиз has one?"}
    XD --> N
    N -- yes --> O["ЕГЕР-Сервиз"]
    N -- no --> G["ГТП-Напомняне"]
```

Notes:

- `EGER_DATA_DIR` overrides all. A relative value is resolved from the working folder. For development: `EGER_DATA_DIR=./data`.
- Linux: `user-dirs.dirs` is in `$XDG_CONFIG_HOME` (if it is an absolute path) or in `~/.config`. `xdgDocumentsDir()` reads the line `XDG_DOCUMENTS_DIR=`. A value equal to the home folder counts as "no documents folder".
- The old folder name `ЕГЕР-Сервиз` stays in use while the new folder `ГТП-Напомняне` has no `клиенти.xlsx` (D35).
- The documents folder and the folder name are found one time per run and cached. `EGER_DATA_DIR` is read on each call.

## 10. Write safety

### 10.1 Temp file and rename

`saveWorkbook()` writes the workbook to a temp file in the same folder. Then `fs.rename()` puts it over the real file. A power cut cannot leave half a file. On an error, the temp file is removed, and the error goes through `storeErrorOf()`.

A write changes the workbook in place ([specs §7](../../plan/specs.md#7-data-safety-rules-excel)). The app loads the file, changes only its own cells, and saves. Bad rows and staff columns stay.

### 10.2 One write at a time

`oneAtATime(job)` is a promise queue. A job starts after the job before it ends. A failed job does not stop the queue. These functions use it:

- `writeData()` → `writeDataNow()`
- `writeHolidayCheck()` → `writeHolidayCheckNow()`
- `refreshComputed()`

Each job loads the file fresh, changes it and saves it. `writeHolidayCheck()` does not read or write the customers. So a holiday check in the background cannot put back an old customer list.

Notes from the code:

- `persistNewIds()` (section 5) saves outside the queue.
- A route reads the data before it calls `writeData()`. That read is outside the queue. `writeDataNow()` writes the customer list of the caller.

### 10.3 The lock check

Excel on Windows holds the file while it is open. A save then fails. The app checks the lock first:

- `isLocked()`: true when the lock file `~$клиенти.xlsx` is there. Else it opens the file for write (`r+`) and closes it again. A lock error gives true. A "no access" error throws `NO_ACCESS`. Other errors give false.
- `assertWritable()`: throws `StoreError('LOCKED')` when `isLocked()` is true. `writeDataNow()`, `writeHolidayCheckNow()` and `refreshComputed()` call it before they load the file. `persistNewIds()` calls it before it saves. `sendReminder()` calls it **before** the SMS goes out ([specs §7](../../plan/specs.md#7-data-safety-rules-excel)).
- `isLockError(err, platform)`: `EBUSY` on all systems. `EPERM` and `EACCES` only on Windows (`win32`).
- `storeErrorOf(err, platform)`: a lock error gives `LOCKED`. `EPERM` or `EACCES` on another system gives `NO_ACCESS`, with a message about the macOS privacy settings.

The `LOCKED` message tells the staff to close the file in Excel. The HTTP answer is 423 ([07 — HTTP API](07-http-api.md)).

## 11. Links to the rules

- [specs D5](../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner): one Excel file is the only data store.
- [specs D30](../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner): an SMS that went out is never lost.
- [specs D31](../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner): the three computed columns.
- [specs D37](../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner): inspection times in "Настройки".
- [specs §7](../../plan/specs.md#7-data-safety-rules-excel): data safety rules.
