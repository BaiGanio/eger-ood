# D01 — One repo, two folders

- **Status:** Accepted
- **Date:** 2026-11-13
- **Rule:** [`plan/specs.md`, section 2, row D1](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

Before chapter 03, one Node server served both apps and the whole project folder. The public site had "Персонал" links to the staff app (`/app`). The public site must be static and open to all. The staff app must be private. The two apps must not know about each other. The owner wanted one place for the code and the plan.

## Decision

The repo holds the two apps in two folders. `site/` is the public site. `staff/` is the staff app. The apps share nothing at run time, and no link goes from one to the other.

```mermaid
flowchart LR
  repo["eger-ood repo"] --> site["site/ public site"]
  repo --> staff["staff/ staff app"]
  site --> pages["GitHub Pages"]
  staff --> pc["Staff PC, 127.0.0.1"]
```

## Consequences

- Good: the public site is static files only. GitHub Pages publishes `site/` with `.github/workflows/pages.yml`.
- Good: the staff server serves only `staff/public/`. `createApp()` in `staff/app.js` uses `express.static` on that folder. Engine code, data and keys stay private.
- Good: each app has its own workflow. `.github/workflows/build.yml` runs only on a change in `staff/` (D32).
- Bad: the law rules of the days off are in two files: `staff/lib/holidays.js` and `tools/update-holidays.mjs`. A change of the law must go into both. `staff/test/holidays.test.js` compares the staff law days with `site/holidays.json`.
- Note: `tools/` at the repo root is a third folder. It holds the holiday script of the site, so that GitHub Pages does not publish it (progress, chapter 04).
- Specs section 4: the public site makes no `/api/` call and has no link to the staff app.

## Links

- Chapters: 03-split-repo.md (git history), 01-goals-and-design.md (git history)
- Code: [staff/app.js](../../../staff/app.js), [.github/workflows/pages.yml](../../../.github/workflows/pages.yml), [.github/workflows/build.yml](../../../.github/workflows/build.yml)
- Related: [D02](./D02-public-repo-no-secrets.md), [D32](./D32-build-and-release-on-github.md)
