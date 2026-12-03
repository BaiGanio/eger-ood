# To-do: texts that must follow the code

Changes of the code that the help pages and other texts do not show yet. Do them in one docs session. Remove a line when it is done.

## Help pages (`staff/public/help/`)

- [ ] **Same plate (chapter 16, D28). Wait: the rule is under question (`specs.md` O7). Do not write this text before the staff answer.** `add.html` and `edit.html`: say that a plate can be in the list only one time, and what the message "Вече има клиент с рег. номер …" means. `errors.html`: add this message. `errors.html`, bad rows: add the reason "рег. номер … вече е на ред N" and what to do (keep one row, delete the other in Excel).

- [ ] **Vehicle type and phone call (chapter 19, D33, D34).** `add.html` and `edit.html`: the new wide form, the buttons "Вид превозно средство" ("Лек автомобил", "Джип", "Автобус", "Електромобил"), "Нов" and "Известяване"; a bus gets 6 months. `sms.html` and `cards.html`: the card is now "За известяване" (was "Очакващи SMS"); a new task or a part of `sms.html` for "Обадих се" (phone icon, yes / no, status "Обадено"). `file.html`: the columns "Вид", "Нов", "Известяване" (the words to type), "Обаждане на" (grey). `errors.html`: the bad-row reasons for "Вид", "Нов" and "Известяване". New screenshots. Also `staff/ИНСТРУКЦИЯ.md`, `plan/15-manual-tests.md` and `help/practice.html` where they name "Очакващи SMS". The vehicle filter (D36): the icon buttons next to "Добави клиент", a click on the icon or "Нов" in a row; best in `cards.html` or a new short task.

- [ ] **Inspection times (chapter 21, D37).** A new task or a part of `template.html`: the card "Срок до следващ преглед", "Нов срок" with its date (a new law does not move saved dates), "Нов (първи преглед)" 36 months, the question "first inspection?" in the edit. `add.html` (lines "+ 1 година", "7 дни преди"), `passed.html`, `overdue.html` ("добавя 1 година"), `days-off.html` ("7 дни преди"): say "the months of the vehicle type in Настройки" and "the reminder days (7 by default)". `add.html`, `edit.html`: truck and tractor. `file.html`: the new rows of the sheet "Настройки" and the words "Камион", "Трактор".

## Other texts

- [ ] **Wait for O7 (same plate).** `plan/15-manual-tests.md` (list B) and `help/practice.html` (list A): add a step "add the customer ТЕСТ a second time → the message shows". Check that no present step needs two rows with one plate.
