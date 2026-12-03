# Glossary

The screen is in Bulgarian. The code is in English. This table joins the two.

## Domain words

| Bulgarian | English | In the code |
|---|---|---|
| ГТП (годишен технически преглед) | annual technical inspection | — |
| "Последен преглед" | last inspection date | `lastServiceDate` |
| "Следващ преглед" | next inspection (expiry) date | `nextServiceDate` (computed) |
| "Напомняне на" | reminder date | `nextReminderDate` (computed) |
| "SMS изпратен на" | time of the SMS of this cycle | `smsSentAt` |
| "Обаждане на" | time of the call of this cycle | `calledAt` |
| "Рег. номер" | plate | `carPlate` |
| "Автомобил" | vehicle model | `carModel` |
| "Вид" | vehicle type | `vehicleType` |
| "Лек автомобил", "Джип", "Автобус", "Електромобил", "Камион", "Трактор" | car, jeep, bus, electric, truck, tractor | `car`, `jeep`, `bus`, `electric`, `truck`, `tractor` |
| "Нов" | new vehicle, first inspection to come | `isNew`, rule key `new` |
| "Известяване" | way to tell the customer | `contactBy` |
| "SMS", "Обаждане" | SMS, phone call | `sms`, `call` |
| "Известен" / "известяване" | told (by SMS or call) | `notifiedAt()` |
| "Почивни дни" | days off of the shop | `holidays` |
| "Официални празници" | official days off | `officialHolidays` |
| "Почивни дни от седмицата" | weekly days off | `weeklyDaysOff` |
| "Срок до следващ преглед" | inspection times (months) | `inspectionRules` |
| "Дни от напомнянето до изтичането" | reminder days | `reminderDaysBefore` |
| "Име на фирмата" | shop name | `businessName` |
| "SMS шаблон" | SMS template | `smsTemplate` |
| "Цена за 1 SMS" | price of one SMS part | `smsPricePerSegment` |
| "Настройки" | settings (view and Excel sheet) | `view-settings`, sheet `Настройки` |
| "Табло" | dashboard | `view-dashboard` |
| "Помощ" | help guide | `public/help/` |

## Status words

| Bulgarian | Code | Meaning |
|---|---|---|
| "Очаква" | `pending` | Reminder day not yet |
| "За днес" | `due` | Reminder day is today or past; tell the customer now |
| "Изпратен" | `sent` | SMS of this cycle went out |
| "Обадено" | `sent` + `calledAt`, no `smsSentAt` | The staff called in this cycle |
| "Просрочен" | `overdue` | Expiry date is past, no new inspection date |

## Cards and filters

| Bulgarian | Key in the code | Meaning |
|---|---|---|
| "Всички клиенти" | `showAllCustomers` | All customers, no filter |
| "За известяване" | `send` | Who to tell now (and up to 30 days ahead) |
| "Известени" (card) | `sentin` | Told in the chosen period (default today) |
| "Известени" (status filter) | `sent` | Every customer with status `sent` |
| "Очаквани за преглед" | `coming` | Told, and the expiry date comes in the period |
| "Просрочени" | `expired` | Overdue in the chosen period (default 7 days) |

## Buttons

| Bulgarian | Function in `scripts.js` | Route |
|---|---|---|
| "Изпрати" | `previewSms`, then `confirmSend` | `POST /api/preview-sms/:id`, `POST /api/customers/:id/send-sms` |
| "Обадих се" | `markCalled` | `POST /api/customers/:id/called` |
| "Добави клиент" / pencil | `saveCustomer` | `POST /api/customers` / `PUT /api/customers/:id` |
| "Провери сега" | `checkHolidaysNow` | `POST /api/holidays/check` |
| "Отвори папката" | `openDataFolder` | `POST /api/data-file/open-folder` |

## Files and folders

| Name | What it is |
|---|---|
| `клиенти.xlsx` | The data file |
| `ГТП-Напомняне` | The data folder in Documents (old name: `ЕГЕР-Сервиз`) |
| `настройки.env` | Twilio keys on the staff PC |
| `незаписани-sms.json` | SMS marks that wait for a free Excel file (D30) |
| `backups/клиенти-YYYY-MM-DD.xlsx` | Daily copies, 30 kept |
| `~$клиенти.xlsx` | The lock file of Excel: the file is open |
