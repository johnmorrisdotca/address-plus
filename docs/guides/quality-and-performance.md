---
title: Quality and performance
section: explanation
order: 24
description: The tests, the corpora, the size and the speed.
---

## Quality assurance

- **Comprehensive test suite**: Vitest runs every parsing scenario from JSON test data, for the US, Canada and each other country
- **Multi-format support**: Tests cover the bundled Japanese prefectures and municipalities and 1,000 generated Japanese records from REST in Pieces
- **Address corpora**: 3,689 cases across fourteen countries, with sources and known gaps documented in [the coverage report](../TEST_COVERAGE.md)
- **Documented examples that run**: every export's TSDoc example is run against the built package by `pnpm docs:check`, with expected answers and declaration comments held by `pnpm docs:legacy-check`
- **Type tests**: `tsd` checks the published type definitions
- **Package check**: `pnpm test:package` packs the built package, installs it in a clean project, and proves that `require`, `import` and the types work for each entry point

## Performance

- **No dependencies**: fuzzy state and province names are matched with the package's own code; hikidashi is bundled in
- **Size**: the root is 100.6 kB minified and gzipped, `/jp` 59.1 kB, `/au` 7.2 kB, `/gb` 8.8 kB, `/de` 12.3 kB and `/fr` 9.3 kB; the optional field entries are 129.5 kB each. [The measured sizes](../bundle-size.json) are refreshed with `pnpm size --write`
- **Fast**: a US or Canadian address parses in about 10 microseconds. `pnpm bench` measures speed, load time and size; [the performance guide](performance.md) has the numbers
