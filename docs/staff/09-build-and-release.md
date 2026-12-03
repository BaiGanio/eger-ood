# 9. Build and release

Rule: D32 (build on GitHub, release by commit words), D35 (names). Code: `staff/tools/build.mjs`, `staff/tools/next-version.mjs`, `.github/workflows/build.yml`.

## The built file

- [caxa](https://github.com/leafac/caxa) packs the Node of the build machine, `node_modules` and the app into one file. So the staff PC needs no Node.
- One build makes the file only for its own OS. So GitHub builds on Windows, Linux and macOS.
- Output: `staff/dist/ГТП-Напомняне.exe` (Windows) or `staff/dist/ГТП-Напомняне` (Linux, Mac).
- `EXCLUDE` in `build.mjs` keeps out: `dist`, `data`, `backups`, `test`, `tools`, all env files, `*.xlsx`, `~$*`, `.DS_Store`, `Thumbs.db`. So the file has no data, no keys, no tests.
- caxa runs `npm prune --omit=dev` before it packs.
- At start the file unpacks into a temp folder. That is why the keys (`настройки.env`) and the data live in the data folder, not next to the app.
- The build stops with a message if the Node needs a shared `libnode` (Homebrew Node). Use the Node of nodejs.org.

## The CI workflow (`build.yml`)

```mermaid
flowchart LR
  push["push to master<br/>that changes staff/**"] --> tests
  manual["Run workflow<br/>(by hand)"] --> tests
  tests["tests<br/>ubuntu, TZ=Europe/Sofia and TZ=UTC"] --> version["version<br/>next-version.mjs<br/>(push only)"]
  version -->|"a version is due,<br/>or a run by hand"| build["build<br/>windows, ubuntu, macos (arm64)<br/>npm run build"]
  build --> pkg["package<br/>GTP-Napomnyane-windows.zip<br/>GTP-Napomnyane-linux.zip<br/>GTP-Napomnyane-mac.zip"]
  pkg -->|"version"| rel["git tag + GitHub Release<br/>(gh release create --generate-notes)"]
  pkg -->|"run by hand"| art["test artifact, no release"]
```

- One run at a time (`concurrency: build-staff`).
- Only the `package` job can write to the repo (`contents: write`).
- `pages.yml` is for the public site only. A change in `docs/` starts no workflow.

## Version rules (`next-version.mjs`)

The tool reads the commits since the highest `v*` tag. It counts only commits that change `staff/`.

| Commit word | Version change | Example |
|---|---|---|
| `feat!:`, `fix!:`, `perf!:`, or a `BREAKING CHANGE:` line | major | 1.4.2 → 2.0.0 |
| `feat:` | minor | 1.4.2 → 1.5.0 |
| `fix:`, `perf:` | patch | 1.4.2 → 1.4.3 |
| `docs:`, `test:`, `chore:`, `refactor:`, no word | none | — |

No tag yet: the first release is v1.0.0.

> **Warning.** A Release is public. A `feat:` or `fix:` commit in `staff/` goes to the staff at once. While O7 (same plate) is open, think before such a commit.

## Deployment

```mermaid
flowchart LR
  rel["GitHub Release<br/>zip for each OS"] -->|"staff download"| pc["Shop PC"]
  pc --> exe["ГТП-Напомняне(.exe)<br/>anywhere"]
  exe -->|"start"| tmp["temp folder<br/>(unpacked app + Node)"]
  tmp -->|"reads"| envf["Documents/ГТП-Напомняне/настройки.env"]
  tmp -->|"reads / writes"| xl["Documents/ГТП-Напомняне/клиенти.xlsx"]
  tmp -->|"opens"| br["browser on http://localhost:3000"]
```

- No signature. Windows shows SmartScreen one time per new version ("Още информация" → "Изпълни въпреки това"). The Mac file is for the owner: "Open Anyway" or `xattr -d com.apple.quarantine <file>`.
- Linux needs glibc 2.28 or newer.
- A new version never touches the data folder.
- `staff/package.json` stays at 1.0.0. The true version is only in the git tag. The app does not show it.
- Install steps for the staff: [`staff/ИНСТРУКЦИЯ.md`](../../staff/ИНСТРУКЦИЯ.md).
