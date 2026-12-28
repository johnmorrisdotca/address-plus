# Changelog

All notable changes to this project are written here, in the style of [Keep a Changelog](https://keepachangelog.com/en/1.1.0/). The project follows [Semantic Versioning](https://semver.org/).

## Unreleased

## 1.14.1 - 2026-12-28

### Changed

- The demo and the docs site have the family's new header, tabs, buttons and footer, from Kazoku UI 2.1. / デモとドキュメントサイトのヘッダー、タブ、ボタン、フッターを、Kazoku UI 2.1 の新しいものにしました。

## 1.14.0 - 2026-12-25

### Changed

- `formatAddress`, `formatUSPS` and `formatCanadaPost` now write a `c/o` line from `careOf`, above the street. / `formatAddress`、`formatUSPS`、`formatCanadaPost` は、`careOf` があれば通りの行の上に `c/o` の行を書くようになりました。
- The site has a site map, so search engines can find every page. / サイトマップを追加し、検索エンジンがすべてのページを見つけられるようにしました。

### Fixed

- `isSameAddress` and `compareAddresses` now answer `false` for two different ZIP codes, postal codes or ZIP+4s. / `isSameAddress` と `compareAddresses` は、郵便番号や ZIP+4 が違うと `false` を返すようになりました。
- A second unit with a number or a letter is now kept in `secondary`, so two different units are no longer treated as the same address. This covers `Building A, Suite 5`, `Bldg 2 Apt 4`, `Floor 2, Suite 5` and a unit written before the street. / 建物、階、部屋などの指定が2つあり、2つ目に番号や文字が付いているときは、2つ目を `secondary` に残すようになりました。それらが違う住所を、同じ住所と扱わなくなりました。`Building A, Suite 5`、`Bldg 2 Apt 4`、`Floor 2, Suite 5`、通りより前に書いた部屋番号が対象です。
- A first line such as `c/o Al Lee` or `Attn: Al Lee` is now read as `careOf` when a comma separates it from the house number, a unit before the house number, a route or a PO box. The house number is then no longer lost. / 1行目の `c/o Al Lee` や `Attn: Al Lee` のあとにカンマで区切って番地、番地の前の部屋番号、地方の配達ルート、私書箱のどれかが続くときは、1行目を `careOf` として読むようになりました。その場合、番地が消えることもなくなりました。
- A `c/o` name that runs into the house number with no comma (`c/o Al Lee 123 Main St`) is now put in `careOf`. Where the line cannot be split (`Attn: Mail Room 5th Floor 200 W Madison St`), its numbers stay in `street`, and it is compared by those numbers and its exact name, with no allowance for a typing mistake. / `c/o Al Lee 123 Main St` のように名前のあとにカンマなしで番地が続く場合も、名前を `careOf` に入れるようになりました。行をうまく分けられない場合（`Attn: Mail Room 5th Floor 200 W Madison St`）は、数字が `street` に残ります。そのような `street` は、完全に一致しなければ同じとはしません。打ち間違いも許しません。
- A line with only a city and a state or province after a comma (`St. John's, NL A1C 1A1`, `Toronto, ON`) is now read as a city, not as a street. / `St. John's, NL A1C 1A1` や `Toronto, ON` のように、市と州だけをカンマで区切った行は、通りではなく市として読むようになりました。
- A state or province alone after a PO box or a rural route (`PO Box 5, NY 10001`) is read as the state, not as the city. / 私書箱や地方の配達ルートのあとに州だけがある場合（`PO Box 5, NY 10001`）は、市ではなく州として読むようになりました。
- A street with a state and no city (`Grand Avenue, IL 60060`, `Queen St W, ON M5H 2N2`, `Park Avenue, NY`) is read as a street and a state. A name of one word before `Center` or `Centre` (`Sioux Center`) is read as a city. / 市がなく、通りと州だけの住所（`Grand Avenue, IL 60060`、`Queen St W, ON M5H 2N2`、`Park Avenue, NY`）を、通りと州として読むようになりました。`Sioux Center` のように、1語のあとに `Center` や `Centre` が付く名前は、市として読みます。
- A box number with a letter (`PO Box 12A`) keeps the letter. A station name no longer takes in the ZIP code after it. / 文字の付いた私書箱の番号（`PO Box 12A`）は、文字も残るようになりました。郵便局名に、後ろの郵便番号が混ざらなくなりました。
- A unit before a line with no comma (`Apt 5, 35 Elm St NY 10001`), or a lower-case Canadian postal code with no comma, no longer leaves the city, state and postcode in the street. / 部屋番号のあとの部分にカンマがない場合（`Apt 5, 35 Elm St NY 10001`）や、カンマなしでカナダの郵便番号を小文字で書いた場合に、市、州、郵便番号が通りに混ざらなくなりました。
- A PO box with a city and a ZIP code but no state (`P.O. Box 9, Seattle 98101`) keeps the whole city name. / 市と郵便番号はあって州がない私書箱の住所（`P.O. Box 9, Seattle 98101`）で、市の名前が途中で切れなくなりました。
- A unit written between a name and the street (`John Smith, Apt 5, 35 Main St`) is no longer read as the street. / 名前と通りの間に書いた部屋番号（`John Smith, Apt 5, 35 Main St`）を、通りと読み間違えなくなりました。
- `formatAddress`, `formatUSPS`, `formatCanadaPost` and `cleanAddress` no longer leave out rural routes, military addresses, site numbers, post office stations or crossing streets. / `formatAddress`、`formatUSPS`、`formatCanadaPost`、`cleanAddress` で、地方の配達ルート、軍の宛先、サイト番号、郵便局名、交差点の通りが抜けなくなりました。
- A second unit is written after a comma, and a rural route after a numbered street, so the text reads back as the same address. With a second unit, `formatCanadaPost` writes both units after the street. / 2つ目の部屋や階などはカンマのあとに、地方の配達ルートは番地のある通りのあとに書くようになりました。出力した文字列を読み直しても同じ住所になります。部屋や階などが2つあるとき、`formatCanadaPost` は両方を通りのあとに書きます。
- `formatCanadaPost` now keeps the postal code when the city or province is missing. / `formatCanadaPost` は、市や州がなくても郵便番号を残すようになりました。
- `cleanAddress` no longer turns `1.5` into `15` or `#4` into `4`, and writes `John's` and `APO` correctly. / `cleanAddress` は `1.5` を `15` に、`#4` を `4` に変えなくなりました。`John's` と `APO` の大文字と小文字も正しくなりました。
- With `expandAbbreviations`, names such as `La Brea` and `St. John's` are no longer rewritten. / `expandAbbreviations` を使っても、`La Brea` や `St. John's` などの名前は書き換わらなくなりました。
- A Canadian address with only a city or only a province before the postal code, and no comma between them (`Toronto M5H 2N2`, `ON M5H 2N2`), is now read correctly. / 市か州の片方だけを郵便番号の前にカンマなしで書いたカナダの住所（`Toronto M5H 2N2`、`ON M5H 2N2`）を、正しく読むようになりました。
- Very long runs of spaces, commas, dots or brackets no longer make parsing take many seconds. / 空白、カンマ、ピリオド、かっこがとても長く続いても、解析に何秒もかからなくなりました。
- Words such as `constructor` in an address no longer cause errors. / 住所に `constructor` などの語があっても、エラーにならなくなりました。
- `cleanAddress`, `parseInformalAddress` and `parseIntersection` no longer throw when given something that is not text. / `cleanAddress`、`parseInformalAddress`、`parseIntersection` に文字列でない値を渡しても、例外が出なくなりました。
- The address field now keeps a value or `options` set before it was registered. An error in your `onChange` no longer marks the address as invalid. / 住所の入力欄は、要素を登録する前に設定した値や `options` を残すようになりました。`onChange` の中でエラーが起きても、住所が無効と判定されなくなりました。

## 1.13.0 - 2026-12-24

### Fixed

- A misspelt US state or Canadian province (`Ilinois`, `Texs`, `Ontaro`) is now read as the state. It no longer takes the city's place or comes out as written. It is read so only when the postal code belongs to that region or, with no postal code, when it follows a city in a part of its own. / 米国やカナダの州の名前に打ち間違いがあっても（`Ilinois`、`Texs`、`Ontaro`）、州として読み取るようになりました。市の名前として扱われたり、書かれたつづりのまま出力されたりすることはなくなりました。そう読むのは、郵便番号がその州のものであるとき、または郵便番号がない場合は、市の後ろに区切って単独で書かれているときだけです。
- **`isSameAddress` and `compareAddresses` now answer `false` for addresses they used to call the same.** A different house number, direction, unit, floor, lot, PO box, site or rural route is another place, and so is a number, unit, floor, lot, box, site or route that only one address has. So are a different street name, street type, city or state: a name may hold only a typing mistake (one edit in five letters or more, two in nine or more; none in shorter, numbered, Japanese or Korean names). Every difference is listed in `differences`, a pair with a difference is never `exact`, two different places are `moderate` at best, and letters of every script are compared. Texts that were not parsed are never the same either. Records merged with an earlier version are worth checking. / **`isSameAddress`と`compareAddresses`は、以前は同じと判定していた住所でも、`false`を返す場合があります。** 番地、方角、部屋番号、階、区画、私書箱、サイト番号（`SITE`）、地方の配達ルートが違えば別の場所です。番地、部屋番号、階、区画、私書箱、サイト番号、配達ルートが片方にしかないときも同様です。通りの名前や種類、市、州の違いも別の場所とします。名前の違いで許すのは、打ち間違いだけです。5文字以上の名前は1か所、9文字以上は2か所までで、それより短い名前、数字の付く名前、日本語や韓国語の名前では許しません。違いはすべて`differences`に出ます。違いがある組は`exact`になりません。別の場所と判定した組は、高くても`moderate`です。どの文字体系の文字も比べます。解析していない文字列どうしも、同じになることはありません。以前の版でまとめた記録は、確認することをおすすめします。
- The comparers of the country modules now tell apart two buildings in Australia, two floors in the United Kingdom, two Korean provinces or neighbourhoods, two localities in India and Brazil, and a number with a hyphen (`12-3`) from one without. / 国別モジュールの比較で、次の違いを区別するようになりました。オーストラリアの建物、イギリスの階、韓国の道・広域市や洞、インドとブラジルの地区、ハイフンのある番地（`12-3`）とない番地です。

## 1.12.2 - 2026-12-23

### Changed

- The package has no dependencies. Misspelt state and province names are matched with its own code in place of `fast-levenshtein`, which is no longer installed or built in, and the answers are the same. `normalizeRegion` takes about a twentieth of the time for a misspelt name and about a tenth for a code or a name spelt right. / 依存パッケージがなくなりました。州名のつづり間違いは `fast-levenshtein` の代わりにパッケージ自身のコードで照合します。`fast-levenshtein` はインストールもビルドへの同梱もされなくなり、結果は変わりません。`normalizeRegion` にかかる時間は、つづり間違いの州名で約20分の1、州コードや正しいつづりの州名で約10分の1になりました。

## 1.12.1 - 2026-12-23

### Fixed

- Buttons, tabs and other controls are no longer selected as text when they are pressed or dragged. / ボタンやタブなどを押したりドラッグしたりしても、文字が選択されなくなりました。

## 1.12.0 - 2026-12-23

### Added

- Browse Japan's places by kind from `/jp`: `findJapanesePlaces` finds prefectures, designated cities and municipalities by name, reading, romaji, code or kind, such as "designated cities", "special wards" or "villages", in English, Japanese, French and German. `JP_TAGS` lists the 13 kinds and `japanesePlaceTags` gives a record's. The address lookups are unchanged. `/jp` grows from 242,659 to 248,125 bytes minified (57.5 to 59.1 kB gzipped); the root is unchanged. / `/jp`から日本の地名を種類で探せるようになりました。`findJapanesePlaces`は、都道府県、政令指定都市、市区町村を、名前、読み、ローマ字、コード、種類（「政令指定都市」「特別区」「村」など）で探します。種類は英語、日本語、フランス語、ドイツ語で指定できます。`JP_TAGS`に13種類があり、`japanesePlaceTags`で各データの種類を調べられます。住所の検索は変わりません。`/jp`は最小化後242,659バイトから248,125バイト（gzipで57.5 kBから59.1 kB）になります。ルートの入口は変わりません。

### Changed

- The README is in English and Japanese, and the longer explanations have moved into guides in both languages. / README を英語と日本語にし、詳しい説明を英語と日本語のガイドに移しました。

- Package-owned build and maintenance scripts and browser tests now use TypeScript checked by `pnpm check`. The Pages demo still serves JavaScript. / パッケージ独自のビルド・保守スクリプトとブラウザテストをTypeScriptに移行し、`pnpm check`で型を検査します。Pagesのデモは引き続きJavaScriptを配信します。

- Use Biome and pnpm 10.34.10 for package checks, enforce Vitest coverage floors, and check the demo with Playwright screenshots and axe. / パッケージの検査にBiomeとpnpm 10.34.10を使い、Vitestのカバレッジ下限を適用し、デモをPlaywrightのスクリーンショットとaxeで確認します。

## 1.11.1 - 2026-12-06

### Fixed

- Recognize Hamamatsu's three current wards and their municipality codes: Chuo (`22138`), Hamana (`22139`) and Tenryu, whose code changes from `22137` to `22140`. The six retired ward names still parse with their historical codes. `JP_MUNICIPALITIES` has 1,896 rows, from 1,894. / 浜松市の現行3区とその市区町村コードに対応。中央区は`22138`、浜名区は`22139`、天竜区は`22137`から`22140`に変わります。廃止された6区の名称も旧コードで読み取れます。`JP_MUNICIPALITIES`は1,894行から1,896行になります。
- Read Girobank as the recipient of its historical `GIR 0AA` postcode when it appears before the post town. / 旧郵便番号`GIR 0AA`を含む住所で、郵便上の町名の前にあるGirobankを宛先名として読み取ります。
- Updated the README, English and Japanese guides, and generated API reference for the published country modules and address field. Corrected parser examples and the documented limits of the bundled Hamamatsu data.
- Updated the demo's English and Japanese guidance and expanded the bulk sample to all fourteen countries. The Clean panel now uses the original input for country-specific postal formatting and names each postal service.
- Corrected the ZIP and Canadian postal-code examples and described the synchronous batch behavior, nullable results and reserved options.

## 1.11.0 - 2026-12-06

### Added

- **The address field speaks French and German** (`<address-plus-field lang="fr">`, `lang="de"`, or a page whose language is French or German): its label, the prompt for an empty required field, the checked and not-checked lines, the error and the warnings count. Any `fr-*` or `de-*` tag counts. A test holds the four tables to the same words.

### Changed

- **The credit lines' sources and licences are links** (kazoku-ui 0.39's credit pieces). The embed page's small credit line and the builder's embed panel name the same sources and licences as before, and each one is now a link, in a tab of its own: GeoNames, CBS, the Australian Bureau of Statistics, Ordnance Survey, La Poste and INSEE to their data, and CC BY 4.0, the Open Government Licence v3.0 and the Licence Ouverte 2.0 to their texts; the builder's "Full credit" is a link to NOTICE.md instead of its address written out. The addresses are NOTICE.md's, in one module, `demo/credit-sources.js`. kazoku-ui is ^0.39.0. Demo only.
- The must-have check is kazoku-ui's check-standard 2026-11-11b (`scripts/check-standard.mjs`, copied unchanged, its new hash recorded in `src/standard.test.js`). Its new item, `playwright-image`, holds CI's Playwright image to the version `pnpm-lock.yaml` pins for `@playwright/test`; here both are 1.64.0.

## 1.10.2 - 2026-11-11

### Changed

- **Every demo page says what it is and credits its data** (kazoku-ui's page frame, check-standard 2026-11-11). The demo and the form-field builder each have a header line ("address-plus アドレスプラス: form field builder", with a way home) and a credit line above the footer that gives each postcode source's credit word for word as `NOTICE.md` does, with its licence's address, what was changed and, for La Poste and INSEE, the day of the data, and links `NOTICE.md`, in English and Japanese, with a title of their own made from the same words; the embed page names each source with its licence in its corner. `NOTICE.md` gains "The credit lines": one line for each source, the form to copy when you take the data from this package.

- CI's browser job runs in the Playwright image and needs no apt mirror (KAZOKU-UI-100). The runner's apt mirror stopped answering on 2026-11-11, so `playwright install --with-deps` failed before a test ran; the usage job now runs in `mcr.microsoft.com/playwright:v1.64.0-noble`, the lockfile's Playwright version, which has the browsers and their system libraries.

## 1.10.1 - 2026-11-11

### Changed

- **The builder's code is in the family's embed panel** (kazoku-ui 0.38, family template 2026-11-11). The nine tabs, Copy, "Copy a link to this field" and "Start again" are all kept, and the panel adds a link that opens the embed page with the choices, the form-field guide in the page's language, and the credit for the data of each country the field reads (the ABS, Ordnance Survey and Royal Mail, La Poste and INSEE, GeoNames) and the region names (kuni), with the address of `NOTICE.md`. The tab chosen stays in the address.

### Fixed

- **`NOTICE.md` credits every source the package ships.** It now has the attribution each licence asks for, for Australia's cross-border postcodes (the Australian Bureau of Statistics, CC BY 4.0), Great Britain's postcode districts (Ordnance Survey and Royal Mail, Open Government Licence v3.0) and France's postcodes and departments (La Poste and INSEE, Licence Ouverte 2.0), each with the licence read on 2026-11-11; it named only GeoNames and CBS before.

## 1.10.0 - 2026-11-11

### Added

- **Four more countries, each its own entry point with its own postcode table:** `/nl` (the Netherlands), `/es` (Spain), `/it` (Italy) and `/nz` (New Zealand), each with a parser, a validator, a formatter (PostNL, Correos, Poste Italiane, NZ Post), a comparer, postcode lookups, and a module for `countries`. The Netherlands' 4,070 four-digit postcode areas are CBS's (Statistics Netherlands, CC BY 4.0); the 11,150 of Spain, 4,736 of Italy and 1,737 of New Zealand are GeoNames' (CC BY 4.0), because none of the postal services publishes its list as open data. The provinces of Spain and Italy and the regions of New Zealand are kuni's, in English and Japanese. A postcode the list does not have is a warning. Size, minified and gzipped: `/nl` 12.4 KB and 5.1 KB, `/es` 26.8 KB and 9.8 KB, `/it` 25.6 KB and 8.4 KB, `/nz` 13.9 KB and 6.0 KB; the main entry point does not change. `pnpm data:countries` makes the tables (`--only nl,es,it,nz`). `NOTICE.md` credits the sources and ships in the package.
- `ParsedAddress.country` and the `country` option take `NL`, `ES`, `IT` and `NZ`; `FormattedAddress.format` takes `postnl`, `correos`, `poste-italiane` and `nz-post`. The `PostcodeRegion` and `PostcodeLookup` types are exported.
- Corpora `test-data/corpus/nl/`, `es/`, `it/` and `nz/` (94 original cases), and the detection suite holds each country's module to the others' corpora and to the US, Canadian and Japanese ones.

- **Three more countries** (`IN` after a place is read as Indiana, never India; a bare `12345-678` is Brazilian only after `CEP` or a state's code; a region that disagrees with a postcode is only ever a warning for Spain, Italy, New Zealand, India and South Korea): `/in` (India), `/kr` (South Korea) and `/br` (Brazil). India's 19,238 PIN codes and South Korea's 34,249 postcodes are GeoNames' (CC BY 4.0, credited in `NOTICE.md`; data.gov.in, India's own open list, could not be reached to read its licence), each with the state or province of the postcode, and the states are kuni's. South Korea's parser reads Hangul (`서울특별시 중구 세종대로 110`) and Latin letters (`110 Sejong-daero, Jung-gu, Seoul 04524`). Brazil has no list of CEPs (the open list holds only the major ones): a CEP is told to a state by the range of its first five digits, checked against GeoNames' 5,525 CEPs, and written addresses are read with the Correios' layout. Size, minified and gzipped: `/in` 38.7 KB and 14.6 KB, `/kr` 49.4 KB and 7.9 KB, `/br` 12.7 KB and 5.3 KB. The corpora `test-data/corpus/in/`, `kr/` and `br/` add 69 original cases. `ParsedAddress.country` and the `country` option take `IN`, `KR` and `BR`; `FormattedAddress.format` takes `india-post`, `korea-post` and `correios`.

### Changed

- The data update script for the country tables is split by country, with the same behaviour. `pnpm check` now runs `scripts/check-max-lines.mjs`, which fails a source file over 500 lines.

## 1.9.0 - 2026-11-03

The demo, the docs and the release tooling follow the family's must-have list. No change to the package's code.

### Added

- **Every way to use it, tested.** `examples/` holds a script tag from jsDelivr and from unpkg, Vite, webpack, React (with a server render), Vue, Svelte, Angular, an iframe of the embed page, TypeScript and Node. `pnpm test:usage` builds, type-checks or runs each against the package as npm packs it, opens the ones with a page in a browser, and checks that the guides hold the same text word for word. CI runs it.
- **Five guides, English and Japanese:** plain HTML and CDNs, Vite and webpack, React, Vue, Svelte and Angular, an iframe, and TypeScript and Node. The README links them ("Every way to use it").
- **`scripts/check-standard.mjs`**, the family's must-have list as a check (kazoku-ui's, copied unchanged), run by `pnpm test`.

### Changed

- The README opens with the package's thumbnail, and the demo carries it as its link preview (og:image) and publishes the card, a dark card and an icon on Pages at `thumbnail.png`, `thumbnail-dark.png` and `icon.png`.
- **The demo's header** has the family's language picker and theme switch (kazoku-ui), and the page is `demo/index.html`.
- **The Release workflow** is run by hand from `main` and calls kazoku-ui's shared release workflow; it refuses a commit CI has not passed and tags the version itself.

## 1.8.0 - 2026-11-03

Parsing a US or Canadian address is over 200 times faster, the root entry is smaller and loads faster, and the code is split into files that each do one job. Nothing a caller can see has changed except the points under Changed. The numbers before and after are in [the performance guide](docs/guides/performance.md).

### Added

- `pnpm bench` (`scripts/benchmark.mjs`): parse speed over each country's corpus, the time a fresh process takes to import an entry point, and the size of every entry point, measured the way `pnpm size` does.
- `pnpm check:size` (`scripts/check-size.mjs`, the family's copy), part of `pnpm check`: no source file holds more than 500 lines of code. `scripts/demo-size.test.mjs` holds the demo's scripts to the same.
- A performance guide, in English and Japanese, and a section in the architecture guide on the file layout.

### Changed

- A US or Canadian address is parsed in about 10 microseconds instead of about 2,200 (109,415 addresses a second over the 1,082-address US corpus, from 450; 98,921 over the Canadian one, from 460). The patterns built from the street-type, state and directional tables were rebuilt for every address; they are made once, on first use, and so are the expressions for the states, the street types and the units, the state texts a parse asks about several times, and the words taken back out of the text.
- `looksJapanese` checks the cheap signs of a Japanese address (a postal code, a designator, an English municipality word) before it normalizes each word to look for a prefecture.
- The root entry is 431 kB minified and 101.8 kB gzipped, from 597 kB and 105.7 kB; `/jp` is 242 kB and 57.5 kB, from 333 kB and 60.6 kB; the field entries 504 kB and 130.1 kB, from 670 kB and 133.0 kB. The Japanese municipalities and the US and Canadian sub-regions are stored as packed text, one row to a line, and unpacked by a small reader. Importing the root takes about 20 ms in a fresh process, from about 41.
- The sub-regions are unpacked the first time a lookup asks, and the Japanese lookup indexes the first time a Japanese address is read, not when the package loads.
- `parseLocationsBatch` and the other batch functions time with `performance.now()`, so `stats.duration` and `averagePerAddress` can be fractions of a millisecond; a batch of a few addresses used to read 0.
- The standard parser is in stages under `src/parsers/standard/`, `src/jp/parse.ts` is split into the script reader, the romaji reader and the shared parts, the demo is one module for each panel and tool, and the test case shapes are one file for each area. The largest hand-written source file is 499 lines, from 1,178. `src/constants/us-street-types.ts` is `us-street-types.data.ts` (kept by hand), and `STREET_TYPE_EXPANSIONS` has a file of its own.
- `pnpm data:sub-regions` writes `src/constants/sub-regions.data.ts`, and `pnpm data:jp` writes the municipalities as packed text.

## 1.7.0 - 2026-10-14

An optional form field and a shared embed builder join the demo and the package, bulk tables download as Markdown and SQL, and the package has an English and Japanese documentation site with a checked example for every export. Parsing, validation, formatting and the country modules are unchanged.

### Added

- Add the bilingual documentation site, checked public examples, paired guides, local search and machine-readable pages.
- Add Markdown and SQL downloads for bulk address tables, using the family’s shared escape-safe writers.
- Add an optional form-associated `address-field` and `defineField`, with native parsing/validation for seven countries, reflected display/form settings, full parser/validator host options, local structured getters and ordinary form reset/disabled/validity support.
- Add shared builder and validated iframe; entered addresses stay out of setup links, code and public events. Events compose through shadow roots with country and validation counts only.
- Share a package-independent embed builder for option controls, preview adapters, code tabs and shareable links.

### Changed

- Bundle both helper dependencies for browser-loadable field scripts; keep individual parser/country entry points and their table isolation.
- Group the package family by kind, alphabetize each group, and include the geography packages and REST in Pieces in the shared footer and README.
- Update the shared family description for addresses in all seven supported countries, including France and Germany.
- The API link in the header reads "API" in English, so that the header takes the same number of rows in English and in Japanese on a phone, as the demo's test of a language change asks.
- Synchronize documentation tooling for repository layouts, generated type references, Node entry points and repository-specific README links.
- Keep complete resource catalogues on the documentation entry index and the active resource beside core navigation; render valid default imports in HTML and Markdown.

## 1.6.0 - 2026-10-09

### Added

- France, as a module of its own: `@johnmorrisdotca/address-plus/fr`. `parseFrenchAddress` reads an address the way La Poste lays one out (its specification SP 8855): who it is care of (`Chez`), an apartment or a door, a floor, a staircase, an entrance, the building, residence or zone, the number with its extension (`12 bis`, `12 B`, `12-14`), the type of voie first and in full in `type` (`rue de la Paix` is `Rue` and `de la Paix`; `av.`, `bd`, `chemin`, `rond-point` and thirty more), a lieu-dit, a box (`BP`, `CS`, `TSA`), and the line of the postcode, the commune and its CEDEX or arrondissement; `F-75008` too. The postcode names the department in `state` (Corsica's 20 split at 20200 into `2A` and `2B`, `971` to `976` overseas). `validateFrenchAddress` checks the postcode against the 6,328 in La Poste's base officielle (it skips that for an address with a CEDEX, whose code the base does not list), `formatLaPoste` writes the six lines in capitals without accents or punctuation, and `compareFrenchAddresses` takes `av.` and `avenue`, `St` and `Saint`, accents and hyphens as the same. `isValidFrenchPostcode`, `isKnownFrenchPostcode`, `parseFrenchPostcode`, `getDepartmentFromFrenchPostcode`, `findFrenchDepartment`, the 101 departments with their regions (`FR_DEPARTMENTS`) and the overseas collectivities (`FR_COLLECTIVITIES`) are in it too, with the tables of words (`FR_STREET_TYPES`, `FR_UNIT_TYPES`, `FR_BUILDING_WORDS`, `FR_NUMBER_EXTENSIONS`).
- Monaco and the overseas collectivities (Saint-Pierre-et-Miquelon, Saint-Barthélemy, Saint-Martin, Wallis-et-Futuna, French Polynesia, New Caledonia) are La Poste's too: the French module reads them and reports `country` as `MC`, `PM`, `BL`, `MF`, `WF`, `PF` or `NC`, the way the British module reports `JE`; its validator says so (`OUTSIDE_FRANCE`). The overseas departments are `FR`. `ParsedAddress` gains `numberExtension`, `staircase`, `entrance`, `lieuDit`, `postalBoxType`, `postalBoxNum`, `cedex`, `arrondissement` and `careOf`, and `country` and `ParseOptions.country` the new codes; `FormattedAddress.format` gains `"la-poste"`.
- Pass `france` in the `countries` option and `parseLocation` and `validateAddress` read French addresses beside the others, by the hint (`country: "FR"`, or an overseas department's or collectivity's code) or by detection: the address ends with France, an overseas territory or Monaco, holds a CEDEX or an arrondissement of Paris, Lyon or Marseille, or its last line is a postcode whose number names a department, a collectivity or Monaco and a commune beside a French type of voie, a box or a lieu-dit. A US ZIP code follows its state and a Canadian postal code ends in a digit, so neither is taken for French; a German address, whose postcode comes first too, is not either. Nothing changes without `countries`.
- A French corpus of 196 original cases (`test-data/corpus/fr/`), with libpostal's seven French fixtures written again as original inputs of the same shapes; none is wrong today. `docs/TEST_COVERAGE.md` has its part, `docs/COUNTRIES.md` the detection rules, the fields and the sources.
- The demo reads France in every panel but Clean (which is the core's, and puts a postcode after the commune): examples for a bis and for a residence, a country choice for France on the parse panel, La Poste's format, `compareFrenchAddresses`, a five-digit code in the postal panel read as a US ZIP code and as a French postcode when its number names a department, France in the pasted list and the French corpus in the corpus panel, in English and in Japanese. The pasted list's sample has seventeen lines, and its CSV nine more columns for the French fields.
- The demo reads Germany the same way: a Germany button on the parse panel, examples with a street and with a c/o line and a floor, Deutsche Post's format, `compareGermanAddresses`, a five-digit code in the postal panel read as a German postcode too (and as a French and a US one when each has it), Germany in the pasted list (nineteen lines now) and the German corpus in the corpus panel, in English and in Japanese.
- Germany, as a module of its own: `@johnmorrisdotca/address-plus/de`. `parseGermanAddress` reads an address the way Deutsche Post and DIN 5008 lay one out: who it is care of (`c/o`, `z. Hd.`, `bei`), a part of the building (`Hinterhaus`, `Haus B`), a flat, a floor and its side, the street's whole name as written in `street` (`Hauptstraße`, `Berliner Str.`, `Am Markt`, `Platz der Republik`) with its house number after it in `number` (`12a`, `12-14`), a Postfach or a Packstation, the Ortsteil, the place and the postcode, with the Land's code in `state`; `D-10115` too. `validateGermanAddress` checks the postcode against the 10,813 in GeoNames' list for Germany, `formatDeutschePost` writes the lines with no punctuation at the end of one and a Postfach's number in pairs, and `compareGermanAddresses` takes `Straße`, `Strasse` and `Str.`, umlauts written out and the house number's letter as the same. `isValidGermanPostcode`, `isKnownGermanPostcode`, `parseGermanPostcode`, `getStateFromGermanPostcode`, `findGermanState`, the sixteen Länder with their Japanese names (`DE_STATES`, from kuni) and the tables of words (`DE_STREET_SUFFIXES`, `DE_STREET_OPENERS`, `DE_UNIT_TYPES`, `DE_BUILDING_WORDS`) are in it too. `ParsedAddress` gains `careOf` (France's has the same meaning), `country` and `ParseOptions.country` `DE`, and `FormattedAddress.format` `"deutsche-post"`.
- Pass `germany` in the `countries` option and `parseLocation` and `validateAddress` read German addresses beside the others, by the hint (`country: "DE"`) or by detection: the address ends with Germany or Deutschland, or its last line is a postcode and a place beside a street that ends in a German suffix and is followed by its number, a Postfach or a Packstation. A French street begins with its number, so a French address is not taken for German, nor a German one for French; `Allee der Kosmonauten 8` is German, the French detection leaving it be.
- A German corpus of 151 original cases (`test-data/corpus/de/`), with libpostal's three German fixtures written again as original inputs of the same shapes; none is wrong today. `docs/TEST_COVERAGE.md` has its part.
- `pnpm data:countries` makes Germany's tables too (`--only de`): the postcodes and the Land of each from GeoNames' postal code file (Creative Commons Attribution 4.0), and the Länder from kuni. `/de` is 26 KB (12 KB gzipped), and the 10,813 postcodes 12 KB of it.
- `pnpm data:countries` makes France's tables too (`--only fr` makes them alone): the postcodes from La Poste's Base officielle des codes postaux and the departments, regions and overseas collectivities from INSEE's Code officiel géographique, both Licence Ouverte 2.0. No commune or street name is in the package: the 6,328 postcodes are 7.5 KB, and `/fr` is 27 KB (9 KB gzipped).

## 1.5.0 - 2026-10-09

### Added

- Australia, as a module of its own: `@johnmorrisdotca/address-plus/au`. `parseAustralianAddress` reads an address the way Australia Post and AS4590 lay one out: a unit before a slash (`3/12 Smith St`) or with its type, a level, a lot, a range, a building's name and the twelve postal delivery types (PO Box, GPO Box, Locked Bag, Private Bag, RMB, RSD, RMS, CMB, CMA, CPA, MS, Care PO), then the suburb, the state by code or name and the postcode; street types come back as AS4590's abbreviations. `validateAustralianAddress` checks the postcode against Australia Post's blocks for each state, letting the 14 postcodes that cross a border (from the ABS's Postal Areas, CC BY 4.0) pass with either state. `formatAustraliaPost`, `compareAustralianAddresses`, `looksAustralian`, the postcode lookups and the tables (`AU_STATES`, `AU_POSTCODE_RANGES`, `AU_STREET_TYPES` and the rest) come with it.
- The United Kingdom, as a module of its own: `@johnmorrisdotca/address-plus/gb`. `parseUKAddress` reads the parts of Royal Mail's Postcode Address File (a flat or a named part of a building, a floor, the building's name, the number, a dependent thoroughfare, the thoroughfare with its descriptor in full, the dependent localities, the post town, a county and the postcode wherever it is written), BFPO, GIR 0AA, and Jersey, Guernsey and the Isle of Man (`country` `JE`, `GY`, `IM`). `parseUKPostcode` and `isValidUKPostcode` hold Royal Mail's grammar with the letters each place allows; `getNationFromUKPostcode` gives the nation, district by district across the borders of Wales and Scotland. `validateUKAddress` checks the area, and in Great Britain the district against Ordnance Survey's Code-Point Open (OGL v3). `formatRoyalMail`, `compareUKAddresses`, `looksBritish` and the tables come with it.
- A `countries` option on `parseLocation` and `validateAddress`: hand them `australia` and `unitedKingdom` and they read those addresses beside the US, Canadian and Japanese ones, by the country hint (`country: "AU"`) or each module's own detection. A hint naming a country whose module was not passed throws a `TypeError` saying how to pass it. Without `countries`, nothing changes; the main entry point grows by under 1 KB, and `/au` (16 KB, 7 KB gzipped) and `/gb` (20 KB, 9 KB gzipped) cost only those who import them.
- `docs/COUNTRIES.md`: the country-module design, how an address finds its country (a British postcode and a Canadian one, four digits and a short ZIP code, `3/12` and `4-123`), the fields each country fills, every data source with its licence, and how to add the next country.
- Australian and British corpora, 266 and 190 original cases (`test-data/corpus/au/`, `test-data/corpus/gb/`), with libpostal's 29 British fixtures and its Manx one written again as original addresses of the same shapes. Eight British cases are still wrong, each explained in `docs/TEST_COVERAGE.md`.
- `pnpm data:countries` regenerates the Australian and British tables: the states and nations with their English and Japanese names from kuni (a devDependency; the rows are copied, so the package keeps one runtime dependency), the border postcodes from the ABS, and the postcode districts and their nations from Code-Point Open.
- The demo reads Australian and British addresses in every panel, with examples for each, a country choice on the parse panel, both in the pasted list, and their corpora in the corpus panel.

### Fixed

- `docs/TEST_COVERAGE.md` said libpostal's parser fixtures hold only US and Canadian addresses. They also hold 29 British ones, 7 French, 3 German and a few from about twenty other countries, and none from Australia.

## 1.4.0 - 2026-10-09

### Added

- A Japanese address corpus of 1,118 cases (`test-data/corpus/japan/`): 837 of the real addresses in Geolonia's normalize-japanese-addresses tests (MIT), its 38 normaliser shapes, and original cases for kanji and full-width numerals, sixteen kinds of dash, postal codes, buildings, 大字 and 郡, Kyoto's street directions, Hokkaido's grids, the twenty designated cities, Tokyo's 23 wards, romaji and unknown places. `docs/TEST_COVERAGE.md` describes it.
- TSDoc on every export, in the published type definitions, so an editor shows on hover what each function, table and type is, its parameters, what it returns (and what `null` or `undefined` means), and an example with its answer. `pnpm docs:check` runs every example against the built package. The API reference (`docs/api.md`) now lists the parameters and return value too.
- `docs/MIGRATING_FROM_PARSE_ADDRESS.md`: moving from parse-address, with every call and field mapped, the answers that differ on purpose shown side by side, and a before and after.
- `streetDirections` on a Japanese address: Kyoto's street directions (`寺町通御池上る`), apart from the town they lead to (`上本能寺前町`). `formatJapanese` and `formatJapaneseEnglish` write them back before the town.

- The demo page: a "Paste a list" panel that parses, checks and formats a list of addresses and saves it as CSV, JSON or TXT; "Japan, part by part", each part of a Japanese address beside its reading, romaji and code; the test corpus, loaded on request and run in the browser; a "Copy code" and a "Copy link" under every panel, with the page's state kept in its address; and cleaning shown step by step, ending in the post office's format.

### Changed

- Two numbers straight after a Japanese town are ban and go, not chome and ban: `寿町2-31` is 2番31号, and `丸の内1-2` now gives ban 1 and go 2 where it gave chome 1 and ban 2. A chome written as such (`1丁目2-3`) is unchanged, as are three numbers. In Geolonia's test set 899 of 907 such pairs are ban and go. The same in romaji (`58-9 Shirakaba-cho`).
- Three numbers after a town named with 大字 or 字, or whose first number is 100 or more, are ban, go and a room.
- A Kyoto town written with its street directions (`寺町通御池上る上本能寺前町`) now has the town `上本能寺前町`; the directions are in `streetDirections`.
- `Urawa-shi` and other romaji names of a city merged away are no longer taken for the ward that kept the name (浦和区); they stay unidentified, as in Japanese script.

### Fixed

- Japanese: 丁 for 丁目 (`3丁1番9号`); a town named with 番町 or 番丁 (`和歌山市7番町`, `学校町通1番町`); a room after a further dash (`6番23-2`, `1番2-403号`); a lettered go (`14-イ22`); kanji numerals before a dash (`四-2-27`, `一-二-三`) or 号室 (`一〇一号室`); `二階堂` read as a town, not a second floor; the dashes `─`, `━`, `⁃` and `˗`.
- Japanese: spaces inside a municipality (`京都市 下京区`, `上北郡 横浜町`) or a town (`藤橋町 亥`); 巿 typed for 市; `ヶ`, `驒`, `﨑` and `髙` written for `ケ`, `騨`, `崎` and `高` in a municipality's name; a short prefecture before a city (`千葉市川市`); a ward with only its prefecture (`大阪府北区`); a prefecture alone without its designator (`東京`).
- Romaji Japanese: an address on several lines, in Japanese order without commas (`Tokyo-to Chiyoda-ku Marunouchi 1-2-3`), with 〒 before it, or with `Chiyoda City` and no `-ku`; a misspelt prefecture after the municipality is no longer read as the building.
- A US address whose street number matches a prefecture's JIS code (`Fl 34`) is no longer taken for a Japanese one.
- `cleanAddress` and `cleanAddressDetailed` write a Japanese address the way Japan Post asks, on one line (`〒100-0005 東京都千代田区丸の内1-2-3`), where they gave a mangled US-style line (`1-2-3 丸の内, 千代田区 13 100-0005`).
- `parseIntersection` takes the whole city after the second street when there is no comma: `Main St and Pine St Tacoma WA` gives the city `Tacoma`, not `St Tacoma`, and `Salt Lake City` keeps all three words.

## 1.3.0 - 2026-10-09

### Added

- `docs/TEST_COVERAGE.md` lists every shape of address that parse-address's and Geo::StreetAddress::US's test suites exercise, each with an original case in the corpus that covers it. The corpus no longer carries any input of those suites: their 65 street-address cases are rewritten as original addresses of the same shapes (`test-data/corpus/us/parse-address-shapes.json`), five shapes only the Perl module tests are added, and the intersection cases use original streets.

### Changed

- In a Canadian address a hyphenated leading number is Canada Post's unit and civic number, unit first: `4-123 Main St`, `Unit 4-123 Main St` and `53-55 Water Street` are unit 4 at 123 and unit 53 at 55. In a US address a hyphenated number such as Queens' `87-11` stays whole, and so does a Canadian one when the address names a unit elsewhere.
- New fields on `ParsedAddress`: `military` (the military delivery line, such as `PSC 802 Box 74`, with APO, FPO or DPO as the city and AA, AE or AP as the state), `compartment` (a Canadian site's compartment) and `highwayContract` (a highway contract route's number).
- `formatAddress` and `cleanAddress` write the unit after the street; `formatCanadaPost` joins it to the civic number, unit first (`4-123 MAIN ST`).
- A type written before the name is a type only in Canada and Puerto Rico; elsewhere it is part of the name (`Avenue of the Americas`).
- Street names keep the letters they were written with when mixed case (`O'Farrell`, `De La Vina`), and a lowercase French particle stays lowercase (`rue des Jardins` gives `des Jardins`).
- Case postale is reported as `CP`, and Box and POB as `PO Box`.

### Fixed

- Every USPS secondary unit designator is read (DEPT, HNGR, KEY, PIER, SLIP, SPC, STOP, TRLR and the rest), with a period, `#` or `No.` before its value, as are the French app., appartement, bureau and unité; HNGR is Hangar.
- A trailing USA, United States or Canada no longer stops the city, state and ZIP being read.
- Rural routes (RR, R.R., Rural Route, RFD), highway contract routes (HC, Star Route) and Canadian site and compartment addresses are read.
- A Canadian unit and civic number joined by a hyphen are split into the unit and the number.
- Street types: CT is Ct, Pk is Park, Landng, Villge, Exten, Crnrs, Cross and Harbour map to the USPS words, Canada Post's Circuit, Cul-de-sac and Diversion are known in full, Est is Estate outside Canada, and French Nord-Ouest and Sud-Ouest are NO and SO.
- A unit in a comma part of its own is read as the unit, not as the city.
- Street names are no longer lowercased and re-capitalized (O'farrell, D'youville, Des Jardins).
- APO, FPO and DPO addresses are read.
- French types with a period (av., boul., ch., crois., imp.) and carré, cours, rond-point, allée, quai, parc, pointe and île are read.
- Canada Post's comma after a French civic number (`275, rue Notre-Dame Est`) is read, and an accented city no longer hides a state: the "al" ending Montréal was read as Alabama, because `\b` treated accented letters as word breaks.
- A city with no comma before it is found after the street (`1600 Amphitheatre Pkwy Mountain View CA`, `8605 Sycamore St Salt Lake City UT`).
- A directional that is the whole street name (North St, Northwest Hwy) is the name, not a predirectional.
- A civic number with a letter (`123A`, `2455-B`) is read as the number.
- Post office box variants: Box alone, POB, case postale, STN, a PO box's ZIP+4, GD and poste restante.
- A province in parentheses (`Montréal (Québec)`) is read as the province.
- A unit written on the line above the street is read as the unit.
- Street suffixes that are also unit words (Key, Trailer, Front, Gate) are read as the type when no value follows.
- A comma between the state and the ZIP no longer makes the state the city.
- `Avenue A`, `Avenue of the Americas` and `Old Post Office Rd` keep their whole names.
- PQ, Que., NF, Nfld. and Île-du-Prince-Édouard are read as provinces.
- Smaller faults: a place's name before the number, a Puerto Rico urbanization (now `locality`), runs of spaces, PMB, numbers spelled out, semicolons and a spaced dash as separators, number-first floors, D.C. with periods, a Canadian highway's direction, a unit after a grid street, FL after General Delivery, `N/A`, quotes round the address, a street with no number and a county read as the city.
- `cleanAddressDetailed` and `formatAddress` no longer put the unit before the number ("Apartment 4 123 Main St").
- Title case no longer damages postal codes, directionals and PO Box ("M5h 2n2", "Nw", "Po Box"), nor turns "de la" into DE LA.
- `normalizeRegion` no longer fuzzy-matches loosely (Osaka gave AK, Tokyo OH, Kyoto CO): the whole input must be close to a whole name, and a Japanese prefecture's name never matches.
- `getZipPrefixesForState` and `getPostalPrefixesForProvince` accept a name ("New York", "Quebec").

## 1.2.0 - 2026-10-09

### Added

- Japanese addresses: `parseLocation` recognises an address written in Japanese (`〒100-0005 東京都千代田区丸の内1丁目2番3号 サンプルビル5階`) or in romaji (`1-2-3 Marunouchi, Chiyoda-ku, Tokyo 100-0005, Japan`) and reads it into the postal code, prefecture, municipality, town, chome, ban, go, building, floor and room, with the prefecture's and municipality's JIS codes and romaji. US and Canadian addresses that only mention a Japanese place, such as `100 Tokyo Ave`, are still read as US and Canadian.
- `country: "JP"` in the parse and validation options, to skip the detection and read an address as Japanese.
- The shared fields are filled for a Japanese address too (state, city, street, number, zip, place), so formatting, comparison and validation treat it like any other address.
- Full-width digits and letters, every kind of dash, kanji numerals (一丁目二番三号), `1の2の3`, a postal code with or without its hyphen, and 日本 or Japan at either end are all read; kanji numerals that belong to a name, such as 三番町 or 麻布十番, are left alone.
- The twenty designated cities can be named without their ward (大阪市, Sapporo), and towns and villages without their district (当別町 for 石狩郡当別町).
- `parseJapaneseAddress`, `looksJapanese`, `normalizeJapaneseAddressText` and `kanjiNumeralsToDigits`.
- `formatJapanese` writes an address in Japanese order, as on an envelope, with the block as `1-2-3` or `1丁目2番3号` (`12番地3` for a land lot in a 大字 town); `formatJapaneseEnglish` writes it in English order.
- `validateAddress` checks a Japanese address against the tables: `POSTAL_REGION_MISMATCH` when the postal code delivers to another prefecture, `MUNICIPALITY_PREFECTURE_MISMATCH`, `UNRECOGNIZED_MUNICIPALITY`, `AMBIGUOUS_MUNICIPALITY` (such as 府中市, in Tokyo and in Hiroshima), `UNRECOGNIZED_POSTAL_CODE` and `INVALID_POSTAL_FORMAT`; `validateJapaneseAddress` runs those checks on a parsed address.
- Lookups over the 47 prefectures, the 1,894 municipalities and the postal codes: `findPrefecture`, `findMunicipalitiesByName`, `findMunicipalitiesByRomaji`, `findMunicipalityByCode`, `municipalitiesOf`, `getPrefectureFromJapanesePostalCode`, `getPostalPrefixesForPrefecture`, and the tables themselves.
- A second entry point, `@johnmorrisdotca/address-plus/jp`, for the Japanese module on its own.
- `pnpm data:jp` regenerates the Japanese tables from Geolonia's address data and Japan Post's postal file.
