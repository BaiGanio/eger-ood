# 10. Testing

Rules: [`plan/specs.md`](../../plan/specs.md) section 9.

## Run

```bash
cd staff
TZ=Europe/Sofia npm test
TZ=UTC npm test
```

Both must pass. CI runs both (`build.yml`, job `tests`). The runner is `node --test`. No other test tool. On 2026-12-03: 255 tests.

Why two time zones: Sofia is UTC+2/+3. A date made with `toISOString()` moves one day back near midnight. The tests catch it only when they run in more than one zone.

## Which test covers what

| Test file (`staff/test/`) | Covers |
|---|---|
| `dates.test.js` | `lib/dates.js` |
| `holidays.test.js` | `lib/holidays.js`, plus `nextReminderDate()` |
| `reminders.test.js` | `lib/reminders.js` |
| `business-rules.test.js` | `lib/reminders.js` with `public/card-lists.js`: the rules as the staff see them |
| `validate.test.js` | `lib/validate.js`, `unknownTemplateNames()` |
| `paths.test.js` | `lib/paths.js` (data folder, old folder, Linux XDG) |
| `folder.test.js` | `openFolderCommand()` |
| `port.test.js` | `lib/port.js`, with a real HTTP server |
| `store.test.js` | `lib/store.js`: round trip, bad rows, locks, temp file, backups, computed columns, two saves at once, rule rows |
| `sms.test.js` | `lib/sms.js` with a fake `send`: retry, pending file, locks |
| `holiday-check.test.js` | `lib/holiday-check.js` with a fake `fetch` |
| `server.test.js` | `app.js` and `refusalOf()`: all routes and the guard, on a temp file and a free port |
| `sms-text.test.js` | `public/sms-text.js`, `DEFAULT_TEMPLATE` |
| `card-lists.test.js`, `pages.test.js`, `calendar.test.js`, `practice.test.js` | The pure browser modules |
| `public.test.js` | Text checks over `public/`: no `on*=` attributes, no `confirm`/`alert`/`prompt`, no fixed SMS price, no empty `catch`, favicon, help pages match `help/js/tasks.js` |
| `next-version.test.js` | `tools/next-version.mjs` |

## How the tests stay safe

- Each test that uses the file sets `EGER_DATA_DIR` to its own temp folder (`fs.mkdtemp`) and removes it at the end. A test never touches the real data.
- The SMS and server tests delete the Twilio keys from the environment. No test sends a real SMS. `sendReminder()` takes an injected `send` function.
- The holiday check takes an injected `fetch`. No test calls the internet.
- `server.test.js` starts the app on port 0 (a free port).

## Rules for new tests

- A rule gets a pure function and a test.
- A bug fix comes with a test that fails before the fix.
- A real SMS test (by hand) uses short English words only. Bulgarian text is UCS-2 (70 characters per part) and uses the Twilio test limit fast.
- Test data comes from `npm run test-data`. Never a copy of a real file. A new customer field goes into the test data too.

## Not tested by code

- The look of the page in a browser. The owner checks it ([`plan/to-do.md`](../../plan/to-do.md) part 1, and list B in [manual-tests.md](manual-tests.md)).
- The real Twilio send. The owner tests it with own phone numbers.
- The built file on Windows (waits for a Windows PC, see [roadmap.md](roadmap.md)).
