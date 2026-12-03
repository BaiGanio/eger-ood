# 20 — Product name and shop name

Rule: `specs.md` D35. Owner request, 2026-12-03: the staff app is sold to many service shops, so the name "ЕГЕР ООД" must go; the icon must be a phone (SMS and calls). Owner chose icon A (`bi-phone-vibrate`) and option 2 (product name + "Име на фирмата" in "Настройки").

## The rule

- Product name "ГТП Напомняне". Folder and file "ГТП-Напомняне". Zips `GTP-Napomnyane-*.zip`.
- "Име на фирмата" in "Настройки": top left, page title, `{{фирма}}` in the SMS.
- An old folder `ЕГЕР-Сервиз` with data stays in use.
- Internal names stay (`EGER_DATA_DIR`, `eger-staff`, the repo).

## Steps

- [x] `specs.md`: D35, D32 zip names.
- [x] `lib/paths.js`: new folder name, old folder kept (`dataDirName`).
- [x] `lib/store.js`: setting "Име на фирмата", new default template.
- [x] `public/sms-text.js`, `lib/sms.js`, `app.js`: `{{фирма}}`.
- [x] `lib/validate.js`: shop name check (40 characters, one line).
- [x] Dashboard: field "Име на фирмата", chip `{{фирма}}`, top left name, phone icon, favicon, banner texts.
- [x] `server.js`, `tools/build.mjs`, `.github/workflows/build.yml`, `package.json`, `.env.example`, `README.md`, `CLAUDE.md`.
- [x] Help pages (text) and `staff/ИНСТРУКЦИЯ.md`.
- [x] `tools/make-test-data.js`: shop name "Автосервиз Тест".
- [x] Tests, both time zones (233).
- [ ] Help screenshots: make them again (`tools/guide-shots.mjs`); they still show "ЕГЕР ООД" and the old icon.

## Owner checks

- [ ] "Настройки": type a shop name, click "Запази шаблона". The name shows at the top left and in "Преглед". Reload: it stays.
- [ ] Clear the name and save: the top left shows "ГТП Напомняне".
- [ ] "Преглед на SMS" of a customer starts with the shop name (with a template that has `{{фирма}}`).
- [ ] The tab icon and the top left icon are a phone.
- [ ] The ЕГЕР PC (old folder `ЕГЕР-Сервиз`): the new version finds the old data. Its saved SMS text still says "ЕГЕР ООД: …" and needs no change.
- [ ] Next Release: the zips are `GTP-Napomnyane-*.zip`, the file is `ГТП-Напомняне.exe`.

## Done when

- [x] No shop name in the staff app code, help or build (only the old folder name, for old installs).
- [x] A new install has an empty shop name and the `{{фирма}}` template.
