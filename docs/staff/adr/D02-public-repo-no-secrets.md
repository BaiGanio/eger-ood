# D02 — Public repo, no secrets and no real data

- **Status:** Accepted
- **Date:** 2026-11-13
- **Rule:** [`plan/specs.md`, section 2, row D2](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

GitHub Pages on a free account needs a public repo (question Q1 in plan/README.md (git history)). Then the staff app code is public too. The staff app works with real customers: names, phones and plates. It also uses Twilio keys, and each SMS costs money. The developer keeps private notes. The owner said yes to a public repo on 2026-11-13.

## Decision

The repo is public. No secret and no real customer data goes into git, ever. The private notes (`dev-notes/`, `plan/01-dev-notes/`) are git-ignored.

## Consequences

- `.gitignore` lists the keys (`.env`, `*.env`, but not `.env.example`), the data (`staff/data/`, `backups/`, `*.xlsx`, `~$*`), the build output (`staff/dist/`) and the private notes.
- The Twilio keys live only in `staff/.env` (developer) or `настройки.env` in the data folder (staff PC). `envFiles()` in `staff/lib/paths.js` gives the two files. `staff/.env.example` has empty values.
- Test data comes only from `staff/tools/make-test-data.js`. The names and phones are invented (specs section 9).
- The help screenshots show fake data only. `staff/tools/guide-shots.mjs` makes them.
- The logs show the customer ID and the Twilio SID, never the phone with the text (`deliver()` in `staff/lib/sms.js`).
- The built files have no data and no keys: `EXCLUDE` in `staff/tools/build.mjs`. A GitHub Release is public too (D32).
- Bad: the security of the staff app cannot rely on secret code. The guard of the local server ([specs section 6](../../../plan/specs.md#6-security-rules)) must work with the code in plain view.
- Bad: an old built file (17 MB) stays in the git history. Chapter 03 removed it from the index only.

## Links

- Chapters: 03-split-repo.md (git history), 05-excel-storage.md (git history), 07-security.md (git history)
- Code: [.gitignore](../../../.gitignore), [staff/.env.example](../../../staff/.env.example), [staff/lib/paths.js](../../../staff/lib/paths.js), [staff/tools/make-test-data.js](../../../staff/tools/make-test-data.js)
- Related: [D01](./D01-one-repo-two-folders.md), [D32](./D32-build-and-release-on-github.md)
