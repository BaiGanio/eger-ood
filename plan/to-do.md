# To-do

All open work in one list. Remove a line when it is done. Git history has the old chapter files (until 2026-12-03: `plan/01-*.md` … `plan/21-*.md`). The "why" of each decision is in `docs/staff/adr/`.

## 1. Owner checks of the staff app (in the browser)

Start: `cd staff && EGER_DATA_DIR=./data npm run test-data && EGER_DATA_DIR=./data npm start`.

**Security (D2, specs section 6)**
- [ ] Click each button one time: add, edit, send, delete, save template, add and remove a day off.
- [ ] Type a phone as `0887123456` in the edit window. The page offers `+359887123456`.
- [ ] F12 → console: no red "Content Security Policy" line.

**Excel file (D5, D31)**
- [ ] A hand edit in Excel shows in the dashboard after a reload.
- [ ] Start with a copy of the real file. Open it in Excel: the three grey columns are at the end, with a value on each good row.
- [ ] The status in Excel is the same as in the dashboard for 5 customers.
- [ ] If the real file has a staff column named "Статус", "Следващ преглед" or "Напомняне на": rename it before the first start (the app takes it over).

**Same plate (D28, wait for O7)**
- [ ] Before the staff get this version: look in the real file for two rows with the same plate. The second row will not load. The banner names it.
- [ ] "Добави" with a plate that is already there: the red message shows, with the name.
- [ ] Edit a customer and keep the plate: the save works.

**Vehicle type and call (D33, D34, D36)**
- [ ] Click "Автобус", then "Нов", then a jeep icon in a row; then a card with a type pressed.
- [ ] "Добави клиент": the window is wide, the rows are short, the buttons are small.
- [ ] Add a customer with each vehicle type, one with "Нов". The icon and the "Нов" badge are right and easy to see. The electric car does not look like the car.
- [ ] A bus with the last inspection today: "Следващ преглед" is 6 months later.
- [ ] A customer with "Обаждане" on the reminder day: "За известяване" shows a phone icon and "Обадих се". A click asks yes / no. After "yes" the status is "Обадено".
- [ ] Excel: the columns "Вид", "Нов", "Известяване", "Обаждане на" are there. Type "Автобус" in "Вид", reload: the dates change.
- [ ] An old file (a copy of the real file) loads, and after the first save it has the four new columns.

**Product name and shop name (D35)**
- [ ] "Настройки": type a shop name, click "Запази шаблона". The name shows at the top left and in "Преглед". Reload: it stays.
- [ ] Clear the name and save: the top left shows "ГТП Напомняне".
- [ ] "Преглед на SMS" starts with the shop name (with a template that has `{{фирма}}`).
- [ ] The tab icon and the top left icon are a phone.
- [ ] The ЕГЕР PC (old folder `ЕГЕР-Сервиз`): the new version finds the old data. Its saved SMS text still says "ЕГЕР ООД: …".
- [ ] Next Release: the zips are `GTP-Napomnyane-*.zip`, the file is `ГТП-Напомняне.exe`.

**Inspection times (D37)**
- [ ] "Настройки": the card shows 6 types, "Нов" 36 and 7 days, also right after the start.
- [ ] "Автобус" → "Нов срок" 12 months from a date in the future, save: no date on the dashboard moves. Edit a bus with a new inspection date on or after that day: "Следващ преглед" is 12 months later.
- [ ] Add a new car ("Нов"): "Следващ преглед" is 3 years later. Edit it with a new date: the app asks "first inspection?"; "yes": "Нов" goes away and the next one is 12 months later.
- [ ] Type 0 or 61: a red message, nothing is saved.
- [ ] Add a truck and a tractor: the icons are right in the form, the table and the filter.
- [ ] Excel: sheet "Настройки" has the 8 new rows, and one row "… Автобус от ДД.ММ.ГГГГ" for the law.
- [ ] An old file (a copy of the real file) loads with the defaults; after the first save it has the rows.

## 2. Windows and Linux test (D32)

No Windows PC for now. On a real Windows PC (or a VM), with the file from the Release:
- [ ] Double-click starts it. The browser opens.
- [ ] Bulgarian text in the console window is readable (code page).
- [ ] Save works. With the file open in Excel, the clear message shows and no data is lost.
- [ ] Write down what the staff click at the SmartScreen warning (check `staff/ИНСТРУКЦИЯ.md` part 1).
- [ ] Stop and start again: the data is still there.
- [ ] Manual test list B6 ([`docs/staff/manual-tests.md`](../docs/staff/manual-tests.md)).
- [ ] Linux PC: "Настройки" → "Файл с данни" shows the documents folder of the desktop (for example `~/Документи/ГТП-Напомняне/клиенти.xlsx`). No second folder `~/Documents` is made.
- [ ] Linux: the file starts with a double-click or `./ГТП-Напомняне`.

## 3. Manual tests and staff practice

Lists: [`docs/staff/manual-tests.md`](../docs/staff/manual-tests.md).
- [ ] Owner reads list B: add, remove, change steps. Update the old card names in it.
- [ ] Owner reads the page "Упражнения" in the browser.
- [ ] Owner runs list B on the developer machine.
- [ ] Staff run list A with the owner next to them.
- [ ] Each **KNOWN** step has a decision: fix or accept.

## 4. Help texts that must follow the code

### Help pages (`staff/public/help/`)

- [ ] **Same plate (chapter 16, D28). Wait: the rule is under question (`specs.md` O7). Do not write this text before the staff answer.** `add.html` and `edit.html`: say that a plate can be in the list only one time, and what the message "Вече има клиент с рег. номер …" means. `errors.html`: add this message. `errors.html`, bad rows: add the reason "рег. номер … вече е на ред N" and what to do (keep one row, delete the other in Excel).

- [ ] **Vehicle type and phone call (chapter 19, D33, D34).** `add.html` and `edit.html`: the new wide form, the buttons "Вид превозно средство" ("Лек автомобил", "Джип", "Автобус", "Електромобил"), "Нов" and "Известяване"; a bus gets 6 months. `sms.html` and `cards.html`: the card is now "За известяване" (was "Очакващи SMS"); a new task or a part of `sms.html` for "Обадих се" (phone icon, yes / no, status "Обадено"). `file.html`: the columns "Вид", "Нов", "Известяване" (the words to type), "Обаждане на" (grey). `errors.html`: the bad-row reasons for "Вид", "Нов" and "Известяване". New screenshots. Also `staff/ИНСТРУКЦИЯ.md`, `docs/staff/manual-tests.md` and `help/practice.html` where they name "Очакващи SMS". The vehicle filter (D36): the icon buttons next to "Добави клиент", a click on the icon or "Нов" in a row; best in `cards.html` or a new short task.

- [ ] **Inspection times (chapter 21, D37).** A new task or a part of `template.html`: the card "Срок до следващ преглед", "Нов срок" with its date (a new law does not move saved dates), "Нов (първи преглед)" 36 months, the question "first inspection?" in the edit. `add.html` (lines "+ 1 година", "7 дни преди"), `passed.html`, `overdue.html` ("добавя 1 година"), `days-off.html` ("7 дни преди"): say "the months of the vehicle type in Настройки" and "the reminder days (7 by default)". `add.html`, `edit.html`: truck and tractor. `file.html`: the new rows of the sheet "Настройки" and the words "Камион", "Трактор".

### Other texts

- [ ] **Wait for O7 (same plate).** `docs/staff/manual-tests.md` (list B) and `help/practice.html` (list A): add a step "add the customer ТЕСТ a second time → the message shows". Check that no present step needs two rows with one plate.
- [ ] Linux note: the help pages say "Документи\ГТП-Напомняне" (Windows). If the staff use Linux every day, the help pages need a Linux note (now only `ИНСТРУКЦИЯ.md` part 8).

## 5. Public site

**Land page `site/zemya.html` (D14, demo)**
- [ ] Owner gives the real text: what the company offers (cultivation, buying land, rent/аренда, other), the area, who to call.
- [ ] Phone and email for land questions, if they are not the ones of D8.
- [ ] Real photos, or photos with a licence for a website. All three demo photos in `site/images/land/` are not the company's own. Replace them all.
- [ ] Owner shows the demo to the owners on the live URL.

**Fuel page `site/goriva.html` (D16, demo)**
- [ ] Owner gives the real text: fuels and oils, minimum order, delivery, area, who to call.
- [ ] Photo rights for each photo.
- [ ] Replace demo text and photos. Then remove `noindex` (`plan/12-seo.md`).

**Other**
- [ ] "29+ години" on `site/index.html` stays until the owners give real data.
- [ ] Map: put in the exact pin and the Google pin link when the Google Business Profile exists (`plan/12-seo.md`, A1 steps 9–10).
- [ ] `site/images/eger1.jpeg` and `site/images/technical-inspection.jpg` are not used. Owner: delete or use.
