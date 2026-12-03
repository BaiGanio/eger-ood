# 1. Overview

## What the app does

"ГТП Напомняне" keeps the customers of a car service shop and their vehicles. It shows the staff who needs a reminder for the annual technical inspection (ГТП). The staff tell each customer by hand: an SMS through Twilio, or a phone call.

The app is a product for many shops (D35). The shop name is a setting ("Име на фирмата"), not a word in the code. The first shop is ЕГЕР ООД.

## Who uses it

| Who | Where | What they do |
|---|---|---|
| Staff of the shop | One PC at the shop (Windows; Linux is possible) | Add and edit customers. Send the SMS or mark the call. Set days off and inspection times. Edit the Excel file by hand when they want. |
| Owner | A Mac | Tests, checks of each chapter, decisions. |
| Contributor | Any PC with Node 20+ | Changes the code. Works on `master` (no branches). |

There is one user at a time. There is no login. The app runs only on the PC of the staff.

## Main jobs

1. Keep a list of customers: name, phone, address, vehicle, plate, last inspection, vehicle type, "Нов", way to tell (SMS or call).
2. Compute the next inspection date and the reminder date for each customer.
3. Show the status of each customer and four cards with lists: "За известяване", "Известени", "Очаквани за преглед", "Просрочени".
4. Send one SMS per cycle by hand, or mark one call per cycle.
5. Keep all data in one Excel file that the staff can open and edit.
6. Know the official days off of Bulgaria and the days off of the shop.

## Quality goals

| Goal | How the app gets it |
|---|---|
| No lost data | Temp file + rename, one write at a time, a daily backup, a lock check before each write ([04-data-model.md](04-data-model.md)). |
| No lost SMS mark | After a send, 4 save tries; then a small file `незаписани-sms.json` (D30). |
| No second SMS | One SMS or call per cycle. The server refuses a second one (D21). |
| Dates are right in every time zone | Dates are `YYYY-MM-DD` text from local parts. Never `toISOString()`. Tests run in two time zones. |
| The staff keep control of the data | The Excel file is the only store and stays easy to edit by hand (D5). |
| Safe on the PC | The server listens on `127.0.0.1` only and refuses other web pages ([08-security.md](08-security.md)). |
| Easy to install | One file per OS, built by GitHub, no Node on the staff PC (D32). |

## Limits (constraints)

- No framework, no build step for the page. Plain HTML, CSS, JavaScript (D10).
- No automatic SMS. No cron, no timer job (D4).
- One Excel file is the only data store (D5). No database.
- The repo is public. No secret and no real customer data in git (D2).
- Text for the staff is Bulgarian. Code and comments are English.
- The staff do not work on Sunday and Monday. A reminder moves earlier to a work day (D7).

## Out of scope

- The public site in `site/`. It shares nothing with the staff app at run time (D1).
- Bulk send, automatic send, SMS delivery status (see [roadmap.md](roadmap.md)).
