---
title: Architecture and generated data
section: explanation
order: 10
description: Keep country isolation, authoritative writers and checks together.
---

## Follow the data boundaries

The root parser and utilities share types and US, Canadian and Japanese data. Eleven [optional country modules](country-modules.md) can be passed to the root parser through `countries`. The form-field entry bundles the root and the AU, GB, FR and DE modules. The `/element/define` entry registers the field in the browser. Both field entries can be imported on a server.

## Keep each stage in a file of its own

`src/parser.ts` reads the country and the kind of address. The US and Canadian street address is read in stages under `src/parsers/standard/` (the first comma part, the city, state and ZIP, the street line, the result), Japanese addresses by `src/jp/` in the script and romaji readers (with `find-places.ts` and `place-tags.ts` there to browse places by kind), and the demo by one module for each panel. No source file holds more than 500 lines of code (`pnpm check:size`). The [performance guide](performance.md) has what each entry point costs.

## Generate tables from their source

`*.data.ts` files belong to the JP, country and sub-region data writers; the two largest are written as packed text, one row to a line, and a small reader unpacks them. Documentation examples come from those writers too. Their `--docs-only` path refreshes stored public example comments offline, retaining source dates, data values and ordering. Normal data generation still follows the documented sources/licences and requires its own data review.

## Keep both documentation checks

The shared site strictly typechecks real package imports and runs examples, showing their output. The native checker still compares every original expected-answer comment and verifies that comments/examples reach published declarations. Its evaluator recognizes imported bindings and the final logged value; existing expected answers are retained. Country isolation, schemas, `tsd`, installed ESM/CommonJS packages and real browser behavior remain separate gates. Read the original [source conventions](../../AGENTS.md), [country design](../COUNTRIES.md), [test coverage](../TEST_COVERAGE.md) and [test schemas](../test-schema.md).

`pnpm check` runs Biome, strict TypeScript and Vitest with V8 coverage floors. `pnpm test:demo` checks the built pages with Playwright and axe, with screenshot comparisons on x64 Linux Chromium. `pnpm test:usage` runs the packed installation examples.
