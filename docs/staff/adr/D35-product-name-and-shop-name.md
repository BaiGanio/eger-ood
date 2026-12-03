# D35 — Product name "ГТП Напомняне" and the shop name

- **Status:** Accepted
- **Date:** 2026-12-03
- **Rule:** [`plan/specs.md`, section 2, row D35](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

On 2026-12-03 the owner said that the staff app is for many service shops, so the name "ЕГЕР ООД" must go. The app does SMS and calls, so the icon must be a phone. The owner chose the icon `bi-phone-vibrate` and option 2: a product name plus a field "Име на фирмата" in "Настройки". The first shop has its data in the old folder `ЕГЕР-Сервиз`.

## Decision

The product name is "ГТП Напомняне" (folder and file "ГТП-Напомняне"). No shop name is in the code. Each shop types its name in "Настройки" → "Име на фирмата". The name shows at the top left and in the page title, and fills `{{фирма}}` in the SMS. An old data folder stays in use. The internal names stay. The public site keeps the name of ЕГЕР ООД.

## Consequences

- `DATA_DIR_NAME`, `OLD_DATA_DIR_NAME`, `dataDirName()` in `staff/lib/paths.js`. The old folder stays in use while the new one has no data file.
- The setting "Име на фирмата" is in the Excel sheet "Настройки" (`businessName` in `staff/lib/store.js`). It is empty by default.
- `checkTemplate()` in `staff/lib/validate.js` checks the name: `BUSINESS_NAME_MAX = 40`, one line. `PUT /api/template` saves it.
- `fillTemplate(template, customer, businessName)` in `staff/public/sms-text.js` fills `{{фирма}}`.
- `DEFAULT_TEMPLATE` is "{{фирма}}: ГТП на {{регистрационен-номер}} изтича {{дата}}. Запазете час". A saved template stays as it is.
- The plate name is `{{регистрационен-номер}}` (owner, 2026-12-03): "{{номер}}" reads like a phone number. The old `{{номер}}` still fills, so a saved template does not break. The button under the text shows only the new name.
- `{{вид-превозно-средство}}` (owner, 2026-12-03) gives the vehicle type in small letters, for the middle of a sentence ("ГТП на автобус Mercedes-Benz Intouro …"). The words are in `VEHICLE_SMS_WORDS` in `staff/public/sms-text.js`. An unknown or empty type gives an empty text. The table column is "Превозно средство": a bus or a tractor is not an "автомобил".
- The build makes `ГТП-Напомняне(.exe)` and the zips `GTP-Napomnyane-*.zip` (D32).
- Internal names stay: `EGER_DATA_DIR`, the app id `eger-staff` (`APP_ID` in `staff/lib/port.js`), the repo name.
- The test data has the shop name "Автосервиз Тест".
- Bad: a developer sees two names: the product name and the old internal names.

## Links

- Chapters: 20-product-name.md (git history)
- Code: [staff/lib/paths.js](../../../staff/lib/paths.js), [staff/lib/store.js](../../../staff/lib/store.js), [staff/public/sms-text.js](../../../staff/public/sms-text.js), [staff/lib/validate.js](../../../staff/lib/validate.js), [staff/lib/port.js](../../../staff/lib/port.js)
- Specs: [section 3, open questions (O3)](../../../plan/specs.md#3-open-questions)
- Related: [D29](./D29-open-data-folder.md), [D32](./D32-build-and-release-on-github.md)
