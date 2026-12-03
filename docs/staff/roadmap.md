# Roadmap

This page gives the **order** of the next work and the **reason**. The status of each chapter is only in [`plan/progress.md`](../../plan/progress.md). The open questions are in [`plan/specs.md`](../../plan/specs.md) section 3. Last update: 2026-12-03.

```mermaid
flowchart LR
  subgraph now["Now: close what is built"]
    n1["Owner checks in the browser<br/>plan/to-do.md part 1"]
    n2["Help texts<br/>plan/to-do.md"]
    n3["Windows and Linux test<br/>plan/to-do.md part 2"]
  end
  subgraph next["Next: answers from the staff"]
    x1["O7 same plate"]
    x2["O8 electric months"]
    x3["O9 keep 'Джип'?"]
    x4["O5 extra pages"]
  end
  subgraph later["Later: owner decides"]
    l1["Risk fixes R1–R10"]
    l2["Show the app version"]
    l3["SMSAPI.bg (ch 18)"]
    l4["Bulk send, delivery status,<br/>sender name"]
  end
  now --> next --> later
```

## Now — close what is built

| Item | Why | Where |
|---|---|---|
| Owner checks in the browser | The code and the tests are done. Only a person can check the page. | [`plan/to-do.md`](../../plan/to-do.md) part 1 |
| Help texts | The help pages do not show the vehicle type, the call, the vehicle filter, the inspection times yet. | [`plan/to-do.md`](../../plan/to-do.md) part 4 |
| Windows test | The staff use Windows. The built file and the Excel lock were tested only on a Mac and Linux. | [`plan/to-do.md`](../../plan/to-do.md) part 2 |
| Staff practice | The staff practise on the real file with a fake customer "ТЕСТ". | [manual-tests.md](manual-tests.md) list A, help page "Упражнения" |

## Next — answers from the staff

| Question | Default until the answer | What the answer changes |
|---|---|---|
| O7: can two rows have the same plate? | The app refuses a second plate (D28). **Do not give this version to the staff before the answer.** | Keep D28, or remove the check in `lib/validate.js` and the bad-row rule in `lib/store.js`. Then the help texts. |
| O8: months for an electric vehicle | 12. The staff can set it in "Настройки" (D37). | Maybe only a new default. |
| O9: keep "Джип"? | Keep, 12 months. | Maybe remove one vehicle type. |
| O5: extra pages | Wait for the talks with the staff. | New chapters. |

## Later — the owner decides

| Item | Why | Notes |
|---|---|---|
| Fix the risks | Safer saves and clear code. | [12-known-risks.md](12-known-risks.md). R1 (lost update) first: read inside the write queue. |
| Show the app version | The staff cannot see which version runs. | The workflow can write the tag into the build. |
| SMS through SMSAPI.bg | About half the price of Twilio. | On hold. Plan in [`plan/18-smsapi.md`](../../plan/18-smsapi.md). Only if a shop needs it. |
| Bulk send | Less clicks on a busy day. | O2: no for now. D4 stays: always by hand. |
| SMS delivery status | The staff see if the SMS arrived. | Needs a callback; the local server is not on the internet. |
| Sender name instead of a number | The customer sees the shop name. | Needs a verified sender at the SMS service. |
| Local copy of Bootstrap and fonts | The page works with no internet (R7). | Changes D10 ("Bootstrap from the CDN"): owner first. |
| Code signing | No SmartScreen click. | Owner: no for now (D32). |
