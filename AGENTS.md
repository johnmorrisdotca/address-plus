# Agents: start here

<!--
Template: kazoku-ui templates/AGENTS.md. When adopting it, copy it to the repo root and fill in Facts. For updates, copy only the text above the marker from this source so package rules stay in sync.
-->

## Read first

- **Family rules.** Before work, fast-forward any spx-stats checkout with `git pull --ff-only` to get current policy. Read its `AGENTS.md` section on who may change what and [`docs/package-work.md`](https://github.com/spxis/spx-stats/blob/main/docs/package-work.md) for board, check, release and hand-off rules.
- **Repo rules.** Before work, read `CONTRIBUTING.md`, the README and Facts for this repo's commands, board, port block, checks, release path and hand-off project.

## Work

- **Board.** To keep work and counts on one board, use the board in Facts with title `<title prefix>: ...` and `--area <title prefix>`. In spx-stats `web/`, list with `pnpm task --board <board> list`, read the full ticket, then use `pnpm task --board <board> claim <id> <who>` with the full ID and the actor as one argument. Claim before work. File and report separate tickets for out-of-scope findings. Leave `done` to the coordinator.
- **Shared look and parts.** When building family pages, use kazoku-ui's header, single Menu, footer and styles so visitors find the same controls. File gaps in shared parts as `kazoku-ui:` tickets on the `kazoku-ui` board and fix them at the source to avoid local copies or workarounds. See kazoku-ui `docs/guides/family-look.md`.
- **Worktrees.** Start in a new worktree from `origin/main` with one agent per repo. Leave the main checkout and other agents' worktrees alone so parallel work stays isolated.
- **Ports.** Use only the block in Facts. Before binding a port, run `lsof -iTCP:<port> -sTCP:LISTEN`. Stop only your own process by PID. Do not use `pkill`, which can stop another session's server.
- **Commits.** Use the configured git identity and Conventional Commits with subjects up to 50 characters for consistent history. Keep AI attribution out and stage named paths only to keep each commit scoped.
- **Generated files.** When output needs changing, edit its source and rerun the generator so the next build keeps the change.
- **Demo and site choices.** Use rows (kind, family, model), tabs, a grid or search so the selection and its options fit on one screen. Do not stack or loop accordions or `<details>`. A single small options fold or a code fold beside its demo is fine.
- **Public work.** Keep private hosts, addresses, home paths, logins, tokens and keys out of files, commits and tickets because they can spread. Keep ticket work on its board and leave GitHub issues, pull requests, discussions and comments untouched.
- **Permission.** Use free operations only so spending stays with the owner. Get owner approval for a new package name, first publish, major version, deprecation or licence change because these affect users or publishing rights.
- **Marks.** Keep SPX, SPXN and SPXIS marks out of MIT packages so the licence cannot be mistaken for permission to use the marks.
- **Languages.** Write user-facing words in English and Japanese for both audiences. In reports and hand-offs put the English beside any Japanese. Use one language per docs page so each version reads on its own.

## Checks, release, hand-off

- **Tooling.** When creating or syncing a family repo, apply `templates/tooling/` from kazoku-ui. Use Biome for lint, `pnpm test:coverage` for Vitest and its four coverage thresholds, and `pnpm test:demo` for Playwright screenshots and axe checks. Coverage thresholds only rise. Keep the release-age and build-script settings in pnpm. See kazoku-ui `docs/agents-template.md` for the files and commands.
- **Package standard.** Before release, require the Pages demo, embed page, docs site in English and Japanese, family files and tested usage examples so people can try and use the package. Copy kazoku-ui's `templates/check-standard.mjs` unchanged to `scripts/` so `pnpm check` catches missing items. See kazoku-ui `docs/package-standard.md`.
- **WebGL.** For live WebGL, use `SOFTWARE_GL_ARGS` from `@johnmorrisdotca/kazoku-ui/testing` in every Chromium project in `playwright.config` to keep draws off the GPU. Run `e2e/freeze.demo.*` via `pnpm test:freeze` in CI and pass `freeze-command: pnpm test:freeze` in `release.yml` to catch excess drawing or leaks. Allow at most one pending frame, no draws at rest or out of sight, no growth in live contexts or GPU objects, and at most 6 million canvas pixels and 4096 per side.
- **Browser runs.** To avoid test contention, run one native browser job at a time and close it when finished. Jobs in `kazoku-ci-image` may run up to the machine's image slots (kazoku-ui `docs/guides/browser-lock.md`).
- **Push gate.** Run `git fetch` and rebase before pushing. To keep main green, pass all Facts checks and the full release gate locally (`pnpm check`, browser tests, `pnpm test:usage` and `pnpm test:freeze` for live WebGL), push fast-forward to `main` and confirm CI with `gh run watch`.
- **Main stays green.** Fix or revert a break you caused on `main` within an hour and report it with `coord.py log --kind note` so it won't hide other failures. File flaky tests at once and fix them before rerunning. For shared files, require green branch CI in each repo before landing in any. machine1 checks each `main` daily and lists failures with their owners.
- **Release.** Bump `package.json`, move the CHANGELOG's Unreleased block under the version, push and wait for CI on that commit. Do not tag and do not publish. To avoid duplicates, the coordinator starts Release from `main` in Actions. Call kazoku-ui's `reusable-release.yml` from the repo's `release.yml`, the file named on npm for trusted publishing (kazoku-ui `docs/release-workflow.md`).
- **Release workflow.** It validates `v<version>` against `package.json`, creates a missing tag and publishes only versions absent from npm. With `require-ci-workflow`, green CI on the same commit counts on any branch and skips repeat checks and the freeze. Failed or timed-out CI without a green run blocks release. With no CI gate or conclusive result, the workflow runs the check and any freeze itself.
- **Hand-off.** To pass finished work to the coordinator, write `<ticket-id>.json` with the full ID and run `python3 -I scripts/handoff/handoff.py` from spx-stats with `check <file>` then `write <file>`, each with `SPX_HANDOFF_PROJECT=<hand-off project>` on the same line. Read replies at the start and before finishing, then release the hold with `pnpm task --board <board> release <id> --by <who>` (actor as one argument).
- **Report.** So the coordinator can act, keep the report under 12 lines. Start with `<your name>, ticket <id> (<title>)` and identify subagents as `subagent of <name>`. Include changes, commit SHAs, CI, decisions and new tickets. End with `HAND-OFF WRITTEN: <path>`. Report any stop at once.

<!-- repo-specific: everything below this line belongs to this repo. A template update never touches it. -->

## Facts

| | |
|---|---|
| Package | `@johnmorrisdotca/address-plus` |
| Repo | `johnmorrisdotca/address-plus` |
| Board | `modules` (Modules and misc; see the one-home table in spx-stats `docs/package-work.md`) |
| Title prefix and `--area` | `address-plus` |
| Ports | 8175 to 8199 only: 8175 demo and dev, 8176 tests, 8177 pictures, 8178 and up worktrees and other servers. The browser checks intercept requests at port 8176 by default and listen on no socket. Set `ADDRESS_PLUS_TEST_PORT` to choose another port in the block |
| Checks before a push | `pnpm check`, `pnpm test:usage`, `pnpm test:demo` (or the files you touched with `pnpm exec playwright test`) |
| Release | `release.yml` (waits for CI to be green on the commit) → `reusable-release.yml`, with the GitHub release page; trusted publisher entry: `release.yml` |
| Hand-off project | `address-plus` |

## This repo

`@johnmorrisdotca/address-plus` parses US, Canadian and Japanese addresses, and Australian, French, German and British ones through their country modules. The coding conventions are in [.github/copilot-instructions.md](.github/copilot-instructions.md); this section covers the toolchain, the layout and the release procedure.

`@johnmorrisdotca/address-plus` parses US, Canadian and Japanese addresses, and Australian, French, German and British ones through their country modules. The coding conventions are in [.github/copilot-instructions.md](.github/copilot-instructions.md); this file covers the toolchain, the layout and the release procedure.

### Toolchain

- Node 26 (`.nvmrc`; `engines` allows 24 and newer) and pnpm 10.34.10 (`packageManager`). Always `pnpm`, never npm or yarn.
- TypeScript 5.9, built with tsup 8.5 to ESM and CommonJS with type declarations in `dist/`.
- Biome 2 for lint, extending the published Kazoku UI config. Repository-wide formatting is disabled to preserve the existing style and shared files.
- Vitest 5 for unit tests, V8 coverage floors in `vitest.config.ts`, and `tsd` for the published type definitions. Coverage floors may only rise.
- Playwright for the demo, field builder, embed and documentation. It runs axe scans and compares desktop screenshots on x64 Linux Chromium.
- The pnpm workspace holds new dependency releases for seven days, except packages in the family's scope. Only esbuild's install scripts are allowed.
- Style: double quotes, 120 columns, 2 spaces, `//` comments that say why, no emoji anywhere, exports gathered at the end of a file. A name starting with `_` may be unused.
- Every public export has a TSDoc block (`/** */`) with a summary, `@param`, `@returns` and an `@example` ending in `// → <answer>`; `pnpm docs:legacy-check` holds each answer to the built package and checks the blocks reach `dist/*.d.ts`. The API reference (`docs/api.md`, `api.html`) is made from them.

### Commands

| Command                  | What it does                                                                                               |
| ------------------------ | ---------------------------------------------------------------------------------------------------------- |
| `pnpm check`             | Biome lint, strict typecheck, both size checks, Vitest coverage, build, docs checks, published type tests, schema checks, package installation and README examples |
| `pnpm check:size`        | `scripts/check-size.mjs`, the family's copy: no source file under `src/` holds more than 500 lines of code (blank lines, comments, tests and `*.data.ts` are not counted) |
| `pnpm test:readme`       | `scripts/check-readme-examples.ts`: builds, then runs every `ts`, `js` and `mjs` block of the README against the built package (`no-run` type-checks only, `no-check` skips an excerpt) |
| `pnpm bench`             | Builds, then `scripts/benchmark.ts`: parse speed over each country's corpus, load time in a fresh process, and the size of every entry point; see [docs/guides/performance.md](docs/guides/performance.md) |
| `pnpm lint`              | Biome lint, with `pnpm lint:fix` for safe fixes                                                            |
| `pnpm typecheck`         | `tsc -p tsconfig.check.json`: `src/**` including the tests, `scripts/**/*.ts` and `e2e/**/*.ts`                          |
| `pnpm test`              | Vitest, once (`pnpm test:watch` to watch, `pnpm test:coverage` to enforce the V8 floors)                    |
| `pnpm test:demo`         | Builds the demo and docs, then runs Playwright behavior, axe and screenshot checks in CI                   |
| `pnpm test:usage`        | Builds and tests the packed installation examples in Node and Playwright, also in CI                      |
| `pnpm build`             | tsup into `dist/`: `dist/index.*`, `dist/jp/index.*`, `dist/au/index.*`, `dist/de/index.*`, `dist/fr/index.*`, `dist/gb/index.*`, `dist/nl/index.*`, `dist/es/index.*`, `dist/it/index.*`, `dist/nz/index.*`, `dist/in/index.*`, `dist/kr/index.*` and `dist/br/index.*`              |
| `pnpm test:types`        | `tsd` on `src/__tests__/types.test-d.ts`; needs `dist/index.d.ts`, so build first                          |
| `pnpm schema:validate`   | Validates every JSON file in `test-data/` against the schemas in `schemas/`                                |
| `pnpm test:package`      | `scripts/check-package.ts`; packs the built package and proves it works as a user installs it             |
| `pnpm docs:legacy-check`        | `scripts/check-docs.ts`: every export has TSDoc and an example whose answer the built package gives; needs `dist/` |
| `pnpm docs:make`         | Writes `docs/api.md`, the API reference, from the TSDoc                                                    |
| `pnpm data:jp`           | Regenerates the Japanese data tables (documented in `scripts/README.md`)                                   |
| `pnpm data:sub-regions`  | Regenerates `src/constants/sub-regions.data.ts` from the Census and Statistics Canada                      |
| `pnpm data:countries`    | Regenerates the Australian, British, French, German, Dutch, Spanish, Italian, New Zealand, Indian, Korean and Brazilian tables from kuni, the ABS, Code-Point Open, La Poste, INSEE, CBS and GeoNames (`docs/COUNTRIES.md`) |
| `pnpm release <version>` | Cuts a release (below)                                                                                     |

Run `pnpm check` before every push. It must pass with nothing disabled: do not turn a lint rule off to get green unless the rule is wrong for this repository, and then say why in the commit.

To refresh a screenshot, build the demo and docs and run `pnpm exec playwright test e2e/views.demo.ts --project=chromium-desk --update-snapshots` in the x64 Linux Playwright image pinned in CI. Review the changed PNGs before committing them.

### Layout

- Fifteen entry points, all built by tsup: `src/index.ts` is the package root, `src/jp/index.ts` is `@johnmorrisdotca/address-plus/jp`, and `src/au/index.ts`, `src/de/index.ts`, `src/fr/index.ts`, `src/gb/index.ts`, `src/nl/index.ts`, `src/es/index.ts`, `src/it/index.ts`, `src/nz/index.ts`, `src/in/index.ts`, `src/kr/index.ts` and `src/br/index.ts` are the country modules `/au`, `/de`, `/fr`, `/gb`, `/nl`, `/es`, `/it`, `/nz`, `/in`, `/kr` and `/br` (the last seven share `src/country/postcode-country.ts`; Korea has a parser of its own in `src/kr/rules.ts`, and each has its rules in `src/<code>/rules.ts`). The `/jp` bundle must not carry the US street-type tables, and every country module must carry none of the US, Canadian or Japanese tables nor each other's; `pnpm test:package` fails if they do. Keep those modules from importing anything that pulls in another country's tables. The main entry point never imports a country module: it takes them in the `countries` option (`src/country/pick.ts`). `docs/COUNTRIES.md` says how to add a country.
- `src/parser.ts` reads the country and the kind of address and hands the text on; `src/parsers/` holds a parser for each kind (military, rural route, PO box, intersection, informal) and `src/parsers/standard/` the US and Canadian street address in stages: `facility.ts` reads the first comma part, `locality-single-line.ts` and `locality-commas.ts` take the city, state and ZIP off the end, `street-line.ts` reads the number, the directionals, the unit and the street type, `finish.ts` writes the result, and `standard-parser.ts` runs them in that order. `src/parsers/standard/patterns.ts` holds the regular expressions those stages build from the tables, made once on first use: build a pattern there, never inside a call, because rebuilding them was four fifths of the time a US address took.
- Japan is `src/jp/`: `parse.ts` detects and starts, `parse-script.ts` and `parse-romaji.ts` read the two ways of writing an address, and `address-parts.ts` holds the block, town and building parts they share. `src/constants/` holds the tables; `src/patterns/` holds every other regular expression; `src/utils/` holds shared helpers; `src/types/` holds the types.
- Every source file holds at most 500 lines of code: `pnpm check:size` fails above that. Split a file that grows by what it does, never by trimming comments. A long table goes in a `*.data.ts` file, which the gate does not count. `demo/*.js` is held to the same by `scripts/demo-size.test.ts`.
- The demo is `demo/demo.js` (the page: its panels' examples, the example buttons, render and start-up) with one module for each part: `shared.js` (language, words and the elements an answer is written with), `panel-parse.js`, `panel-validate.js`, `panel-format.js`, `panel-compare.js`, `panel-postal.js` and `panel-clean.js`, `fields.js`, `links.js` (the address bar and copy buttons), `extras.js` with its three tools in `extras-japan.js`, `extras-bulk.js` and `extras-corpus.js`, and the words in `words-en.js` and `words-ja.js`. A module the page imports must export every name another imports: only the demo's browser tests (`pnpm test:demo`) catch a missing one.
- Tests are in `src/__tests__/`. Their data is JSON in `test-data/`, one folder per area, validated against `schemas/`. Test-only scripts live in `scripts/*.test.ts`.
- Run package-owned scripts directly with Node 24. It strips the TypeScript types and resolves local imports by their explicit extensions.

### Generated data

Files named `*.data.ts` (the Japanese prefectures, municipalities and postal prefixes under `src/constants/jp/`) are written by `pnpm data:jp`, those under `src/constants/au/`, `de/`, `fr/`, `gb/`, `nl/`, `es/`, `it/`, `nz/`, `in/`, `kr/` and `br/` by `pnpm data:countries`, and `src/constants/sub-regions.data.ts` is written by `pnpm data:sub-regions`. Never edit them by hand: change the generator in `scripts/` and run it again. Prettier ignores `*.data.ts`, so the generator's output does not have to be formatted.

The two big generated tables are written as packed text, not as objects: `municipalities.data.ts` one municipality to a line as `code|name|kana|romaji` and `sub-regions.data.ts` one sub-region to a line as `name|parentCity|state|type|alias~alias`. A small reader unpacks each (`src/constants/jp/unpack-municipalities.ts`, `src/constants/sub-regions.ts`), the sub-regions the first time a lookup asks and the municipalities when the module loads, behind a `/* @__PURE__ */` mark so a bundler can drop them from a build that never reads them. The packing is `scripts/jp/pack.ts` and `scripts/sub-regions/pack.ts`, and the tests in `src/__tests__/japan/packing.test.ts` and `src/__tests__/utilities/sub-regions.test.ts` hold the packed text to its reader. `src/constants/us-street-types.data.ts` is the one `*.data.ts` file kept by hand (USPS Publication 28): it is named so only because the size gate does not count a long table, and it is edited like any source.

### Release procedure

1. Add each change under `## Unreleased` in `CHANGELOG.md` as it lands, in Keep a Changelog style (`### Added`, `### Changed`, `### Fixed`).
2. From a clean `main`, run `pnpm release <version>` (for example `pnpm release 1.2.0`). It refuses a dirty tree, a branch other than `main`, an empty Unreleased section, and a version that is not greater than the current one. Otherwise it sets the version in `package.json`, moves the Unreleased entries under `## <version> - <today>`, commits `chore(release): <version>`, and tags `v<version>` locally. It pushes nothing.
3. Delete the local tag (`git tag -d v<version>`) and push the commit only: `git push origin main`. Agents never push a tag.
4. When CI is green on that commit, the owner or the coordinating session runs the Release workflow from `main`. It refuses a commit CI has not passed, tags `v<version>`, publishes to npm with provenance by trusted publishing (no token: the package's Trusted Publisher setting on npmjs.com names `release.yml`), and creates the GitHub release with the changelog section as its notes.

Never change the version by hand, and never publish from a laptop.

### Commits

Conventional Commits, as the family rules above say; the message says what changed and why. No AI attribution of any kind.

### Documentation site

`pnpm docs:check` builds and strictly checks imported API/guide examples. `pnpm docs:legacy-check` retains expected-answer and published-declaration checks. `pnpm docs:site` adds the bilingual site, preserved API anchors, local search and llms files after `pnpm site`. `pnpm docs:make` retains the full Markdown reference. The two optional field entries are `/element` and `/element/define`. Shared docs/README files remain unchanged and are excluded from local reformatting because their hashes are checked.

The JP and country writers accept `--docs-only` to refresh stored public-table examples without fetching or changing source data or metadata. Normal data generation continues to own those files.
