# D13 — A commit message after each change; the owner commits

- **Status:** Accepted
- **Date:** 2026-11-13
- **Rule:** [`plan/specs.md`, section 2, row D13](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

An agent makes most of the changes in work sessions. The owner wants to review each change before it goes into git. The repo is public (D2), so a bad commit is public at once. Since D32 a commit word in `staff/` can also make a public release.

## Decision

After each file change, the agent gives a commit message for it. The owner reviews the change and decides on the commit. The agent never commits or pushes without the owner's word.

## Consequences

- [CLAUDE.md](../../../CLAUDE.md) has this as a hard rule. Specs section 10 repeats it.
- All work is on `master`. There are no chapter branches (specs section 10).
- The subject starts with a Conventional Commits word (`feat:`, `fix:`, `docs:`, `test:`, `chore:` …). In `staff/`, `feat:`, `fix:` and `perf:` make a public release (D32, `stepOf()` in `staff/tools/next-version.mjs`). So the word is a release decision too.
- A new package needs a reason in the commit message (specs section 8).
- Note: the example in specs section 10 ("Fix date shift in dates.js") has no Conventional Commits word. CLAUDE.md and D32 ask for the word.

## Links

- Chapters: none (work rule). See plan/README.md (git history), "Rules for every session".
- Files: [CLAUDE.md](../../../CLAUDE.md), [staff/tools/next-version.mjs](../../../staff/tools/next-version.mjs)
- Specs: [section 10, work rules](../../../plan/specs.md#10-work-rules)
- Related: [D02](./D02-public-repo-no-secrets.md), [D32](./D32-build-and-release-on-github.md)
