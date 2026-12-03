# D04 — No automatic SMS, no cron

- **Status:** Accepted
- **Date:** 2026-11-13
- **Rule:** [`plan/specs.md`, section 2, row D4](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

The old `server.js` had a daily cron job (`node-cron`) that sent SMS. The send logic was in two places: the route and the cron job (bug 5 in chapter 06). The cron job had no error handler, so a locked Excel file gave an unhandled error. Each SMS is paid. A wrong automatic send cannot be taken back. The staff PC is not on at all times.

## Decision

The app never sends an SMS by itself. A person clicks for each SMS. There is no cron and no timer job.

```mermaid
flowchart LR
  click["Staff click Изпрати"] --> preview["Window Преглед на SMS"]
  preview --> confirm["Staff confirm"]
  confirm --> send["sendReminder()"]
  send --> twilio["Twilio"]
  send --> mark["Mark smsSentAt in Excel"]
```

## Consequences

- `sendReminder(customerId)` in `staff/lib/sms.js` is the one way an SMS goes out. The route `POST /api/customers/:id/send-sms` calls it.
- `node-cron` is gone from `staff/package.json`.
- The check of the official days off (D25) runs at start, on a page load, and on "Провери сега", at most once in 30 days. It is not a timer job (`staff/lib/holiday-check.js`).
- The browser asks `/api/status` every 5 seconds (`setInterval` in `staff/public/scripts.js`). This only shows if the server runs. It sends nothing.
- A day with no staff at the PC sends no SMS. D21 makes this safe: a "За днес" customer stays "За днес" until the expiry date, so a missed day loses nothing before that date.
- One SMS at a time. A "send to all" button is open question O2 (default: no).
- Later items, not planned: automatic daily send, bulk send ([progress.md](../../../plan/progress.md), "Later").

## Links

- Chapters: 06-reminder-logic.md (git history), 01-goals-and-design.md (git history), [18-smsapi.md](../../../plan/18-smsapi.md) (no timer for a delivery check either)
- Code: [staff/lib/sms.js](../../../staff/lib/sms.js), [staff/lib/holiday-check.js](../../../staff/lib/holiday-check.js), [staff/app.js](../../../staff/app.js)
- Related: [D21](./D21-overdue-and-one-sms-per-cycle.md), [D25](./D25-official-days-off-and-calendar.md), [D30](./D30-sent-sms-never-lost.md)
