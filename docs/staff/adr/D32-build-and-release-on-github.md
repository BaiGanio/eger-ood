# D32 — Build and release on GitHub by the commit words

- **Status:** Accepted, changed by D35
- **Date:** 2026-11-16
- **Rule:** [`plan/specs.md`, section 2, row D32](../../../plan/specs.md#2-decisions-do-not-reopen-without-the-owner)

## Context

The staff get one built file and install no Node (chapter 09). `caxa` packs the Node of the computer that runs the build, so the Windows file must be built on Windows. The owner had no Windows PC for some days. Homebrew's Node needs `libnode.dylib`, so a Mac build with it does not start. The owner wants versions with no hand work.

## Decision

GitHub builds the staff file, not the owner's PC: Windows, Linux, and Mac (Apple chip, for the owner only). Releases are automatic, by the commit words (Conventional Commits). One workflow first runs the tests in both time zones, then builds only if they pass and a version is due. Built files never go into git. The files have no signature.

```mermaid
flowchart LR
  push["Push to master, change in staff/"] --> tests["Tests: Europe/Sofia and UTC"]
  tests --> version["next-version.mjs"]
  version -->|no version| stop["No build"]
  version -->|new tag| build["Build: windows, linux, mac"]
  build --> release["Tag and GitHub Release, three zips"]
```

## Consequences

- `.github/workflows/build.yml` ("Staff tests and build") has the jobs `tests`, `version`, `build`, `package`. `concurrency` lets one run go at a time.
- `staff/tools/next-version.mjs`: `stepOf()` reads a subject; `nextVersion()` gives the next tag. `fix:` / `perf:` = patch, `feat:` = minor, `feat!:` / `fix!:` / `BREAKING CHANGE:` = major. Other words make no release. The first release is v1.0.0. Tests: `staff/test/next-version.test.js`.
- `staff/tools/build.mjs` (`npm run build`) packs into `staff/dist/`. `EXCLUDE` keeps out data, keys, tests and tools. It stops on a Node that needs `libnode`.
- "Run workflow" gives a test build with no release.
- The commit word is a release decision. A `feat:` or `fix:` commit in `staff/` goes to the staff at once (D13).
- No signature: on Windows the staff click "Още информация" → "Изпълни въпреки това" one time per version ([ИНСТРУКЦИЯ.md](../../../staff/%D0%98%D0%9D%D0%A1%D0%A2%D0%A0%D0%A3%D0%9A%D0%A6%D0%98%D0%AF.md), part 1). On a Mac: "Open Anyway" or `xattr -d com.apple.quarantine`.
- `staff/package.json` stays at 1.0.0. The true version is only in the tag. The app does not show its version.
- The Linux file needs glibc 2.28 or newer.

## History

- 2026-11-16: a separate `test.yml` was merged into `build.yml` the same day.
- 2026-12-03 (D35): the zips are `GTP-Napomnyane-windows.zip`, `-linux.zip`, `-mac.zip`, and the file is `ГТП-Напомняне(.exe)`. Before, the file had the shop name.

## Links

- Chapters: 09-packaging.md (git history), 20-product-name.md (git history)
- Code: [.github/workflows/build.yml](../../../.github/workflows/build.yml), [staff/tools/next-version.mjs](../../../staff/tools/next-version.mjs), [staff/tools/build.mjs](../../../staff/tools/build.mjs)
- Related: [D02](./D02-public-repo-no-secrets.md), [D10](./D10-no-framework-no-build-step.md), [D13](./D13-commit-message-after-each-change.md), [D35](./D35-product-name-and-shop-name.md)
