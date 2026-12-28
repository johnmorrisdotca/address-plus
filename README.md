<p align="center"><a href="https://johnmorrisdotca.github.io/address-plus/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/thumbnail-dark.png"><img src="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/thumbnail.png" alt="Address Plus: six addresses laid out the way their post offices ask, on labels." width="1200"></picture></a></p>

<h1 align="center">Address Plus <sub>アドレスプラス</sub> — US and Canadian address parser</h1>

<p align="center">アメリカとカナダの住所を解析するパッケージ</p>

**Try it:** [the demo](https://johnmorrisdotca.github.io/address-plus/), in your browser with nothing to install · [Documentation](https://johnmorrisdotca.github.io/address-plus/docs/) · [Getting started](https://johnmorrisdotca.github.io/address-plus/docs/guides/getting-started.html) · [API reference](https://johnmorrisdotca.github.io/address-plus/api.html)

**試す**：[デモ](https://johnmorrisdotca.github.io/address-plus/)は、何もインストールせずにブラウザーで使えます · [ドキュメント](https://johnmorrisdotca.github.io/address-plus/docs/) · [はじめに](https://johnmorrisdotca.github.io/address-plus/docs/guides/getting-started.html) · [API リファレンス](https://johnmorrisdotca.github.io/address-plus/api.html)

The demo parses, validates, formats, compares and cleans addresses in your browser. Paste a list from any of the fourteen supported countries and save the results as CSV, JSON, text, Markdown or SQL. You can also inspect the parts of a Japanese address or run all 3,717 corpus cases, including the known gaps. Tool inputs can appear in the page URL and copied tool links.

デモは、住所の解析、検証、書式の整形、比較、整理をブラウザーで行います。対応する14か国の住所の一覧を貼り付けて、結果を CSV、JSON、テキスト、Markdown、SQL で保存できます。日本の住所の各部分を調べたり、3,717 件の住所データ（既知の未対応を含みます）をすべて実行したりもできます。入力した内容は、ページの URL やコピーしたリンクに入ることがあります。

<p align="center"><img alt="TypeScript" src="https://img.shields.io/badge/types-TypeScript-2f5d4a"> <a href="https://johnmorrisdotca.github.io/address-plus/docs/api/main/index.html"><img alt="105.2 kB minified and gzipped" src="https://img.shields.io/badge/min%2Bgzip-105.2%20kB-2f5d4a"></a> <a href="https://www.npmjs.com/package/@johnmorrisdotca/address-plus#provenance"><img alt="Published with npm provenance" src="https://img.shields.io/badge/npm-provenance-2f5d4a"></a></p>

<table align="center">
<tr>
<td align="center" valign="top">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/hero-desk-dark.webp">
<img src="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/hero-desk-light.webp" alt="The demo on a desk, in English: the family header with its language chooser and theme switch, then the Parse panel and the Validate panel side by side." width="600">
</picture>
<br><em>The demo on a desk: each panel answers the example in its box, with the call that made it.</em><br><em>机の上のデモ。各パネルは入力欄の例に答え、使った呼び出しも示します。</em>
</td>
<td align="center" valign="top">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/hero-phone-dark.webp">
<img src="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/hero-phone-light.webp" alt="The Parse panel on a phone, in Japanese: 住所の解析 (parseLocation), an example address and its fields." width="190">
</picture>
<br><em>On a phone, in Japanese, in the device's light or dark.</em><br><em>日本語表示のスマートフォン。端末の明るい表示と暗い表示に合わせます。</em>
</td>
</tr>
</table>

A TypeScript address parser and normalizer for the US, Canada and Japan, with [eleven opt-in country modules](docs/guides/country-modules.md). It supports Japanese script and romaji, Canadian English and French abbreviations, postal codes, facility names and parenthetical parsing. See the [parse-address migration guide](docs/MIGRATING_FROM_PARSE_ADDRESS.md) for compatible calls and differences in results.

アメリカ、カナダ、日本の住所を解析して形をそろえる TypeScript のパッケージで、[追加で使う11か国のモジュール](docs/guides/ja/country-modules.md)もあります。日本語表記とローマ字、カナダの英語とフランス語の略語、郵便番号、施設名、かっこ書きに対応します。同じ呼び出しと結果の違いは、[parse-address からの移行の説明](docs/MIGRATING_FROM_PARSE_ADDRESS.md)をご覧ください。

## In 30 seconds / 30秒で始める

```ts
import { parseLocation } from "@johnmorrisdotca/address-plus";
console.log(parseLocation("1600 Pennsylvania Ave NW, Washington, DC 20500")?.state);
```

Parse locally, then choose the validator or formatter for your country. A parsed shape is not a delivery guarantee. The [getting started guide](docs/guides/getting-started.md) explains null results and country selection.

端末の中で解析してから、その国の検証や書式の関数を選びます。解析できた形でも、配達できるとは限りません。結果が null になる場合と国の指定は、[はじめに](docs/guides/ja/getting-started.md)で説明しています。

## Who it is for / こんな方に

For forms, imports and local tools that need structured address fields, known postal-region checks and country-specific formatting. Import the country modules you need. The optional form field bundles parsers for the US, Canada, Japan, Australia, France, Germany and the UK. Parsing uses no hosted lookup service.

住所を項目に分けたデータ、郵便の地域の確認、国ごとの書式が必要な、フォーム、データの取り込み、手元のツール向けです。必要な国のモジュールを読み込みます。任意の住所入力欄には、アメリカ、カナダ、日本、オーストラリア、フランス、ドイツ、イギリスの解析が入っています。解析に外部の検索サービスは使いません。

## Features / 特長

### What's in it / 含まれるもの

- **US Address Parsing**: Reads USPS street types, directionals, secondary units and [documented address shapes](docs/TEST_COVERAGE.md#gap-analysis-united-states)
  **アメリカの住所の解析**：USPS の通りの種類、方角、部屋番号などと、[文書化した住所の形](docs/TEST_COVERAGE.md#gap-analysis-united-states)を読みます
- **Canadian Address Parsing**: Canada Post bilingual support (English/French)
  **カナダの住所の解析**：Canada Post の2言語（英語とフランス語）に対応します
- **Japanese Address Parsing**: Addresses in Japanese (〒100-0005 東京都千代田区丸の内1丁目2番3号) or romaji (1-2-3 Marunouchi, Chiyoda-ku, Tokyo), with bundled prefecture, municipality and postal-prefix tables
  **日本の住所の解析**：日本語（〒100-0005 東京都千代田区丸の内1丁目2番3号）とローマ字（1-2-3 Marunouchi, Chiyoda-ku, Tokyo）の住所を読みます。都道府県、市区町村、郵便番号の先頭の表を同梱しています
- **The Netherlands, Spain, Italy and New Zealand**: `/nl`, `/es`, `/it` and `/nz` read `Keizersgracht 123A, 1015 CJ Amsterdam`, `Calle de Alcalá, 42, 3º B, 28014 Madrid`, `Via del Corso, 12/A, 00186 Roma RM` and `3/45 Dominion Road, Auckland 1024`, with postcode data from CBS and GeoNames
  **オランダ、スペイン、イタリア、ニュージーランド**：`/nl`、`/es`、`/it`、`/nz` は、`Keizersgracht 123A, 1015 CJ Amsterdam`、`Calle de Alcalá, 42, 3º B, 28014 Madrid`、`Via del Corso, 12/A, 00186 Roma RM`、`3/45 Dominion Road, Auckland 1024` を読みます。郵便番号のデータは CBS と GeoNames のものです
- **India, South Korea and Brazil**: `/in`, `/kr` and `/br` read Indian PIN codes, Korean addresses in Hangul or Latin letters, and Brazilian addresses with CEP and state ranges
  **インド、韓国、ブラジル**：`/in`、`/kr`、`/br` は、インドの PIN コード、ハングルかローマ字の韓国の住所、CEP と州の範囲があるブラジルの住所を読みます
- **Australia, France, Germany and the United Kingdom**: `/au` reads `3/12 Smith St, Parramatta NSW 2150` the Australia Post way, `/fr` reads `12 bis rue de la Paix, 75002 Paris` the La Poste way, `/de` reads `Hauptstraße 12a, 10115 Berlin` the Deutsche Post way, and `/gb` reads `Flat 2, 14 High Street, London NW9 0AA` the Royal Mail way, each with its own validator, formatter and postcode lookups
  **オーストラリア、フランス、ドイツ、イギリス**：`/au` は `3/12 Smith St, Parramatta NSW 2150` を Australia Post の形で、`/fr` は `12 bis rue de la Paix, 75002 Paris` を La Poste の形で、`/de` は `Hauptstraße 12a, 10115 Berlin` を Deutsche Post の形で、`/gb` は `Flat 2, 14 High Street, London NW9 0AA` を Royal Mail の形で読みます。それぞれに検証、書式、郵便番号の検索があります
- **Facility Detection**: Extracts business/landmark names with various separators
  **施設名の検出**：いろいろな区切り方の会社名や目印の名前を取り出します
- **Intersection Parsing**: Handles street intersections with multiple formats, and knows "Newfoundland and Labrador" is a province, not two streets
  **交差点の解析**：いくつかの書き方の交差点に対応し、"Newfoundland and Labrador" は2つの通りではなく州だと判断します
- **Postal Codes Know Their Region**: Finds the state or province a ZIP or postal code belongs to, lists the codes a region uses, and flags an address whose code names another region
  **郵便番号から地域**：ZIP コードや郵便番号が属する州を調べ、地域が使う番号を一覧にし、番号が別の地域を指す住所に印を付けます
- **Comprehensive Address Components**: Numbers, streets, units, cities, states, postal codes
  **住所の部品**：番地、通り、部屋、市、州、郵便番号
- **Batch Processing**: Efficiently process multiple addresses with performance statistics
  **まとめて処理**：多くの住所を効率よく処理し、性能の統計も返します
- **No Dependencies**: fuzzy state and province names are matched with the package's own code (kanji numerals are read with `@johnmorrisdotca/hikidashi`, bundled into the build)
  **依存なし**：州名のあいまい一致はパッケージ自身のコードで行います（漢数字はビルドに含めた `@johnmorrisdotca/hikidashi` で読みます）
- **TypeScript First**: Full type definitions included
  **TypeScript 対応**：型定義がすべて含まれます
- **parse-address Migration**: The same parser call names, with a snake-case option and [a guide to fields and differences in results](docs/MIGRATING_FROM_PARSE_ADDRESS.md)
  **parse-address からの移行**：同じ解析の呼び出し名で、snake_case のオプションと、[項目と結果の違いの説明](docs/MIGRATING_FROM_PARSE_ADDRESS.md)があります

## Use it in your project / プロジェクトで使う

### Install under another name / 別の名前でインストールする

```sh
npm install address-parser@npm:@johnmorrisdotca/address-plus
```

```ts no-check
import { parseLocation } from "address-parser";
console.log(parseLocation("123 Main St, New York, NY 10001")?.zip);
```

### Install / インストール

```sh
# npm
npm install @johnmorrisdotca/address-plus

# pnpm
pnpm add @johnmorrisdotca/address-plus

# yarn
yarn add @johnmorrisdotca/address-plus
```

### Address field for a form / フォームの住所入力欄

Use the [embed builder](https://johnmorrisdotca.github.io/address-plus/builder.html)
for a live preview and framework/HTML snippets. Import
`@johnmorrisdotca/address-plus/element/define`, then put
`<address-field country="CA" name="shipping-address" required></address-field>`
inside a form. It submits the raw text like a normal field and exposes parsed
results locally. The optional browser entry includes all seven country parsers;
the core and individual country imports remain separate. Read the
[field guide](docs/embeds.md) for host options, form reset/validity and private
frame messages. Validation checks format, not whether mail can be delivered.

[埋め込みビルダー](https://johnmorrisdotca.github.io/address-plus/builder.html)で、プレビューと、フレームワークや HTML のコードを確認できます。`@johnmorrisdotca/address-plus/element/define` を読み込み、フォームの中に `<address-field country="CA" name="shipping-address" required></address-field>` を置きます。普通の入力欄と同じように入力した文字を送信し、解析結果はページの中で使えます。任意のブラウザー用の入口には7か国すべての解析が入っています。本体と国ごとの読み込みは別のままです。ページ側のオプション、フォームのリセットと入力チェック、埋め込みフレームとの非公開のメッセージは[入力欄の説明](docs/embeds.md)をご覧ください。検証は形を確認するもので、郵便が届くかどうかではありません。

### Usage / 使い方

Longer JavaScript, TypeScript and CommonJS examples are in [Using the parser](docs/guides/using-the-parser.md).

JavaScript、TypeScript、CommonJS の長い例は[解析の使い方](docs/guides/ja/using-the-parser.md)にあります。

## Every way to use it / いろいろな使い方

Each is a tested file in [`examples/`](./examples) (`pnpm test:usage`), with a guide in English and Japanese: [script tag](./docs/guides/html-and-cdn.md), [Vite and webpack](./docs/guides/bundlers.md), [React, Vue, Svelte, Angular](./docs/guides/frameworks.md), [iframe of the embed page](./docs/guides/embed-in-an-iframe.md), [TypeScript and Node](./docs/guides/typescript-and-node.md).

それぞれ [`examples/`](./examples) にテスト済みのファイルがあり（`pnpm test:usage`）、英語と日本語のガイドがあります：[script タグ](./docs/guides/ja/html-and-cdn.md)、[Vite と webpack](./docs/guides/ja/bundlers.md)、[React、Vue、Svelte、Angular](./docs/guides/ja/frameworks.md)、[埋め込みページの iframe](./docs/guides/ja/embed-in-an-iframe.md)、[TypeScript と Node](./docs/guides/ja/typescript-and-node.md)。

## Examples / 使用例

### US Addresses / アメリカの住所

```js
import { parseLocation } from "@johnmorrisdotca/address-plus";

// Basic address
parseLocation("123 Main Street, Anytown, NY 12345");

// Address with directionals
parseLocation("456 N Broadway Ave, Los Angeles CA 90210");

// Address with secondary unit
parseLocation("789 Oak St, Apt 4B, Boston MA 02101");

// Fractional address numbers
parseLocation("123 1/2 Main Street, Los Angeles CA 90028");

// PO Box
parseLocation("PO Box 1234, Small Town, MT 59718");

// Business/facility with address
parseLocation("Starbucks, 1234 Coffee Lane, Seattle WA 98101");
```

### Canadian Addresses / カナダの住所

```js
import { parseLocation } from "@johnmorrisdotca/address-plus";

// English format
parseLocation("123 Main Street, Toronto ON M5V 1A1");

// French format
parseLocation("456 Rue Saint-Jacques, Montréal QC H3C 1G1");

// Bilingual
parseLocation("789 Avenue des Pins Ouest, Montréal QC H2W 1S6");
```

### Intersections / 交差点

```js
import { parseIntersection } from "@johnmorrisdotca/address-plus";

// Various intersection formats
parseIntersection("Main St & Broadway");
parseIntersection("5th Street and Park Avenue");
parseIntersection("Highway 101 & Interstate 280");
```

### Parse a list / 一覧を解析する

```ts
import { parseLocationsBatch } from "@johnmorrisdotca/address-plus";
const batch=parseLocationsBatch(["123 Main St, New York, NY 10001", ""]);
console.log(batch.results.length,batch.errors.length);
```

### Use a country module / 国のモジュールを使う

```ts
import { parseLocation } from "@johnmorrisdotca/address-plus";
import { france } from "@johnmorrisdotca/address-plus/fr";
console.log(parseLocation("12 bis rue de la Paix, 75002 Paris",{countries:[france]})?.numberExtension);
```

### Show an address field / 住所の入力欄を表示する

```html
<script type="module">
  import "@johnmorrisdotca/address-plus/element/define";
</script>
<form><address-field name="shipping-address" country="CA" required></address-field></form>
```

### React with the native element / React で標準の要素を使う

```jsx no-check
import { createElement } from "react";
import "@johnmorrisdotca/address-plus/element/define";
export function ShippingAddress(){return createElement("address-field",{name:"shipping-address",country:"CA",required:""});}
```

### Vue with the native element / Vue で標準の要素を使う

```vue
<script setup>
import "@johnmorrisdotca/address-plus/element/define";
</script>
<template><address-field name="shipping-address" country="CA" required /></template>
```

Configure Vue's `compilerOptions.isCustomElement` to recognize `address-field`. Keep raw values in trusted form/host code; public field events contain counts and status.

Vue の `compilerOptions.isCustomElement` に `address-field` を認識させます。入力された元の値は、信頼できるフォームやホストのコードで扱います。公開されるイベントに含まれるのは件数と状態だけです。

### Svelte with the native element / Svelte で標準の要素を使う

```svelte
<script>
  import "@johnmorrisdotca/address-plus/element/define";
</script>
<address-field name="shipping-address" country="CA" required></address-field>
```

<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/parse-desk-dark.webp">
<img src="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/parse-desk-light.webp" alt="The parse panel showing structured fields for a US address" width="600">
</picture>
<br><em>The parse panel keeps input, fields and the native call together.</em><br><em>解析パネルは、入力、項目、使った呼び出しを並べて表示します。</em>

<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/validate-desk-dark.webp">
<img src="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/validate-desk-light.webp" alt="The validation panel showing known postal-region findings" width="600">
</picture>
<br><em>The validator distinguishes errors from warnings.</em><br><em>検証はエラーと注意を分けて示します。</em>

<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/format-desk-dark.webp">
<img src="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/format-desk-light.webp" alt="The format panel showing native postal address lines" width="600">
</picture>
<br><em>The formatter chooses the selected country’s postal layout.</em><br><em>書式は、選んだ国の郵便の形にします。</em>


<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/compare-desk-dark.webp">
<img src="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/compare-desk-light.webp" alt="The compare panel showing native similarity and field differences for two addresses" width="600">
</picture>
<br><em>The compare panel keeps each input and the detailed native verdict visible.</em><br><em>比較パネルは、2つの入力と詳しい判定を表示したままにします。</em>

## API

The [documentation](https://johnmorrisdotca.github.io/address-plus/docs/) supplies paired guides, checked imports, local search and individual export pages. The [API index](https://johnmorrisdotca.github.io/address-plus/api.html) retains its old anchors.

[ドキュメント](https://johnmorrisdotca.github.io/address-plus/docs/)には、英語と日本語のガイド、確認済みの読み込み、ページ内検索、エクスポートごとのページがあります。[API の索引](https://johnmorrisdotca.github.io/address-plus/api.html)は以前のアンカーを保っています。

The [full API reference](docs/api.md) covers the root, all country entries and both field entries, with signatures, parameters, return values and worked examples. The same TSDoc ships in the type definitions, so your editor shows it on hover.

[API リファレンス全文](docs/api.md)には、本体、すべての国の入口、2つの入力欄の入口の、シグネチャ、引数、戻り値、例があります。同じ TSDoc が型定義にも含まれるので、エディターでカーソルを合わせると表示されます。

The two main calls and the fields they return are in [Calls and address fields](docs/guides/calls-and-fields.md); postal codes are in [Postal codes and regions](docs/guides/postal-codes.md); Japanese addresses are in [Japanese addresses](docs/guides/japanese-addresses.md); the other countries are in [Addresses of other countries](docs/guides/other-countries.md).

主な2つの呼び出しと返る項目は[呼び出しと住所の項目](docs/guides/ja/calls-and-fields.md)、郵便番号は[郵便番号と地域](docs/guides/ja/postal-codes.md)、日本の住所は[日本の住所](docs/guides/ja/japanese-addresses.md)、ほかの国は[ほかの国の住所](docs/guides/ja/other-countries.md)にあります。

### Migrating from parse-address / parse-address からの移行

`parseLocation`, `parseAddress`, `parseIntersection` and `parseInformalAddress` keep their names. `{ useSnakeCase: true }` gives parse-address's `sec_unit_type` and `sec_unit_num`. [Migrating from parse-address](docs/MIGRATING_FROM_PARSE_ADDRESS.md) maps the calls and fields and shows where results differ.

`parseLocation`、`parseAddress`、`parseIntersection`、`parseInformalAddress` は同じ名前です。`{ useSnakeCase: true }` を指定すると、parse-address の `sec_unit_type` と `sec_unit_num` になります。呼び出しと項目の対応、結果が違うところは、[parse-address からの移行](docs/MIGRATING_FROM_PARSE_ADDRESS.md)にあります。

### Batch Processing / まとめて処理

Parse a whole list in one call: `parseLocations`, `parseAddresses`, `parseInformalAddresses` and `parseIntersections` return an array, and the `...Batch` forms (`parseLocationsBatch` and the rest) also return the errors, by input index, and the statistics, with `stopOnError` and the parsing options. The functions, options and result types are in [Batch processing](docs/BATCH_PROCESSING.md), and the [guide to lists and saving results](docs/guides/batch-and-downloads.md) shows how to keep failed rows.

一覧全体を1回の呼び出しで解析できます。`parseLocations`、`parseAddresses`、`parseInformalAddresses`、`parseIntersections` は配列を返し、`...Batch` の形（`parseLocationsBatch` など）は、入力の番号ごとのエラーと統計も返します。`stopOnError` と解析のオプションもあります。関数、オプション、結果の型は[まとめて処理](docs/BATCH_PROCESSING.md)に、失敗した行を残す方法は[一覧と結果の保存のガイド](docs/guides/ja/batch-and-downloads.md)にあります。

## Theming / 見た目の設定

The optional field follows `theme="auto"`, `light` or `dark`, and supports native size, width, label and language settings. Core parser results are plain data and have no presentation theme. The [field guide](docs/guides/form-field-and-embeds.md) and [native embed reference](docs/embeds.md) describe attributes and host options.

任意の入力欄は `theme="auto"`、`light`、`dark` に従い、大きさ、幅、ラベル、言語の設定ができます。解析の結果はただのデータで、見た目のテーマはありません。属性とホストのオプションは、[入力欄のガイド](docs/guides/ja/form-field-and-embeds.md)と[埋め込みの仕様](docs/embeds.md)にあります。

## Limits / 制限

Parsing and known postal-data checks do not establish deliverability or occupancy. A region warning is distinct from a fatal parse error. Country tables retain their documented upstream coverage; the parser does not make external lookups. Batch performance statistics include runtime timing rather than a promise of constant latency.

解析や郵便データの確認は、配達できることや人が住んでいることを示すものではありません。地域の注意は、解析の失敗とは別のものです。国ごとの表の範囲は、元のデータの範囲のとおりで、解析は外部の検索をしません。まとめて処理の性能の統計は実行時間を含みますが、いつも同じ速さだと約束するものではありません。

Tests, corpora and measured speed and size are in [Quality and performance](docs/guides/quality-and-performance.md).

テスト、住所データ、速さとサイズの測定は[品質と性能](docs/guides/ja/quality-and-performance.md)にあります。

## Accessibility / アクセシビリティ

The native field uses a labelled text input and participates in form validity, reset and disabled state. The demo's controls have visible labels, keyboard interaction and live answers. Core data/functions have no UI; a custom host must provide its own labels, focus and error announcements. The [field guide](docs/guides/form-field-and-embeds.md) explains fallback behavior.

入力欄はラベルの付いたテキスト入力で、フォームの入力チェック、リセット、無効の状態に対応します。デモの操作にはラベルがあり、キーボードで使え、結果はその場で出ます。解析のデータと関数には画面がありません。独自の画面では、ラベル、フォーカス、エラーの読み上げを自分で用意してください。代わりの動きは[入力欄のガイド](docs/guides/ja/form-field-and-embeds.md)で説明しています。

## Browser support / 対応するブラウザー

The build targets ES2022, so it runs in any current browser with ES2022 support (Chrome 94, Firefox 93,
Safari 15, Edge 94 or newer) and in Node.js 24 or newer.

ビルドの対象は ES2022 なので、ES2022 に対応する今のブラウザー（Chrome 94、Firefox 93、Safari 15、Edge 94 以降）と、Node.js 24 以降で動きます。

## Languages / 言語

The demo and docs have English and Japanese interfaces. The native field's labels and status also support French and German. Canadian parsing includes English and French abbreviations, and Japanese inputs can use Japanese script, romaji and full-width digits. Country modules keep native postal names.

デモとドキュメントの画面は英語と日本語です。入力欄のラベルと状態の表示はフランス語とドイツ語にも対応します。カナダの解析は英語とフランス語の略語に対応し、日本の入力は日本語表記、ローマ字、全角の数字を使えます。国のモジュールは、その国の郵便の名前を保ちます。

## Roadmap / 今後の予定

Keep the existing country entries isolated and maintain the documented parser, validator and formatter contracts. New country data or changed normalization rules need their own fixtures and release review.

今ある国の入口を分けたまま保ち、解析、検証、書式の決まりを守ります。新しい国のデータや、そろえ方の規則を変えるときは、専用のテストデータとリリース前の確認が必要です。

## Architecture / 構成

The [architecture guide](docs/guides/architecture.md) explains the root parser, optional country modules, generated tables, form field and checks. See also [country extension](docs/COUNTRIES.md) and [test coverage](docs/TEST_COVERAGE.md).

[構成の説明](docs/guides/architecture.md)では、本体の解析、任意の国のモジュール、生成した表、入力欄、確認の仕組みを説明しています。[国の追加](docs/COUNTRIES.md)と[テストの範囲](docs/TEST_COVERAGE.md)もご覧ください。

<a name="the-name"></a>

## The name / 名前の由来

Address Plus extends the parse-address style with typed results, validation, formatting, comparison and country modules. アドレスプラス is the Japanese reading used by the shared family pages.

Address Plus は、parse-address の形に、型の付いた結果、検証、書式、比較、国のモジュールを加えたものです。アドレスプラスは、シリーズのページで使う日本語の読みです。

## Where it comes from, and where it is used / 出典と利用先

- [REST in Pieces](https://github.com/spxis/rest-in-pieces) - A fake-data REST service that uses Address Plus to write invented addresses in seven countries, each in its post's own format with a postcode that exists in the right region, and to validate and format addresses sent to it
  ダミーデータを返す REST サービスです。Address Plus で、7か国の架空の住所を、各国の郵便の形と、正しい地域にある郵便番号で作り、送られた住所の検証と整形もします
- [parse-address](https://github.com/scaleway/parse-address) - Original inspiration and API compatibility target
  発想の元で、API の互換を目指す相手です

### The family / ファミリー

<!-- family:start (made by kazoku-family-readme from @johnmorrisdotca/kazoku-ui/family-template; change that, not this) -->
Address Plus is one of a family of small packages, all made for the same site. [See them all](https://johnmorrisdotca.github.io/).
Each is at [github.com/johnmorrisdotca](https://github.com/johnmorrisdotca) or [github.com/spxis](https://github.com/spxis). Each is MIT unless it says otherwise.

Address Plus は、同じサイトのために作られた小さなパッケージのファミリーの一つです。すべてのパッケージは[一覧ページ](https://johnmorrisdotca.github.io/)で見られます。どのパッケージも上の2つのアカウントのどちらかにあります。特に書かれていなければ、ライセンスは MIT です。

**Text tools / テキストツール**

- [Address Plus](https://github.com/johnmorrisdotca/address-plus) (アドレスプラス), [demo](https://johnmorrisdotca.github.io/address-plus/): address parsing and formatting.
  住所の解析と整形。
- [Dokokana](https://github.com/johnmorrisdotca/dokokana) (どこかな), [demo](https://johnmorrisdotca.github.io/dokokana/): Japanese name search.
  日本人の名前の検索。
- [Hikidashi](https://github.com/johnmorrisdotca/hikidashi) (引き出し), [demo](https://johnmorrisdotca.github.io/hikidashi/): tools for Japanese text.
  日本語の文章に使える小さなツール。
- [Kirimoji](https://github.com/johnmorrisdotca/kirimoji) (切り文字), [demo](https://johnmorrisdotca.github.io/kirimoji/): a Japanese word splitter, with readings.
  日本語の文章の分かち書きと読み。
- [Korasiku](https://github.com/johnmorrisdotca/korasiku) (コラシック), [demo](https://johnmorrisdotca.github.io/korasiku/): many terms found in a text at once.
  文章の中の多くの語をまとめて検索。
- [Ludishtein](https://github.com/johnmorrisdotca/ludishtein) (ルーディシュタイン), [demo](https://johnmorrisdotca.github.io/ludishtein/): the closest word in a list.
  いちばん近い単語の検索。

**Games / ゲーム**

- [Domino](https://github.com/johnmorrisdotca/domino) (ドミノ), [demo](https://johnmorrisdotca.github.io/domino/): dominoes and Mexican Train.
  ドミノとメキシカントレイン。
- [Gunjin](https://github.com/johnmorrisdotca/gunjin) (軍人), [demo](https://johnmorrisdotca.github.io/gunjin/): hidden-rank strategy games.
  駒の階級を隠して遊ぶ戦略ゲーム。
- [Hitotsu](https://github.com/johnmorrisdotca/hitotsu) (一つ), [demo](https://johnmorrisdotca.github.io/hitotsu/): a coloured-card shedding game.
  色つきのカードを出し切るゲーム。
- [Houseki](https://github.com/johnmorrisdotca/houseki) (宝石), [demo](https://johnmorrisdotca.github.io/houseki/): gem matching puzzles.
  宝石をそろえるパズル。
- [Jarajara](https://github.com/johnmorrisdotca/jarajara) (ジャラジャラ), [demo](https://johnmorrisdotca.github.io/jarajara/): mahjong tiles as SVG.
  SVG の麻雀牌。
- [Jirai](https://github.com/johnmorrisdotca/jirai) (地雷), [demo](https://johnmorrisdotca.github.io/jirai/): minesweeper with no guessing.
  当てずっぽうに頼らず解けるマインスイーパー。
- [Karakuri](https://github.com/johnmorrisdotca/karakuri) (からくり), [demo](https://johnmorrisdotca.github.io/karakuri/): eight hyper-casual puzzles.
  手軽に遊べる8種類のパズル。
- [Kazu](https://github.com/johnmorrisdotca/kazu) (数), [demo](https://johnmorrisdotca.github.io/kazu/): Sudoku and other number puzzles.
  ナンプレなどの数字パズル。
- [Korokoro](https://github.com/johnmorrisdotca/korokoro) (コロコロ), [demo](https://johnmorrisdotca.github.io/korokoro/): dice and their odds.
  ダイスと出目の確率。
- [Kumimoji](https://github.com/johnmorrisdotca/kumimoji) (組み文字), [demo](https://johnmorrisdotca.github.io/kumimoji/): a fast crossword tile game.
  文字タイルをクロスワードのように並べて速さを競うゲーム。
- [Kyuubu](https://github.com/johnmorrisdotca/kyuubu) (キューブ), [demo](https://johnmorrisdotca.github.io/kyuubu/): a cube puzzle, 2×2 to 7×7.
  回して遊ぶキューブパズル（2×2〜7×7）。
- [Meikyuu](https://github.com/johnmorrisdotca/meikyuu) (迷宮), [demo](https://johnmorrisdotca.github.io/meikyuu/): mazes on grids of many shapes.
  さまざまな形のマスで作る迷路。
- [Narabe](https://github.com/johnmorrisdotca/narabe) (並べ), [demo](https://johnmorrisdotca.github.io/narabe/): abstract board games on one engine.
  一つのエンジンで動くアブストラクトゲーム。
- [Sugoroku](https://github.com/johnmorrisdotca/sugoroku) (双六), [demo](https://johnmorrisdotca.github.io/sugoroku/): backgammon and its variants.
  バックギャモンとその派生ルール。
- [Suido](https://github.com/johnmorrisdotca/suido) (水道), [demo](https://johnmorrisdotca.github.io/suido/): a pipe puzzle.
  パイプをつなぐパズル。
- [Tenka](https://github.com/johnmorrisdotca/tenka) (天下), [demo](https://johnmorrisdotca.github.io/tenka/): a conquest game on a real map.
  実際の地図で遊ぶ征服ゲーム。
- [Tobiishi](https://github.com/johnmorrisdotca/tobiishi) (飛び石), [demo](https://johnmorrisdotca.github.io/tobiishi/): peg solitaire.
  ペグ・ソリティア。
- [Toranpu](https://github.com/johnmorrisdotca/toranpu) (トランプ), [demo](https://johnmorrisdotca.github.io/toranpu/): playing cards and solitaire.
  トランプとソリティア。
- [Tsunagi](https://github.com/johnmorrisdotca/tsunagi) (繋ぎ), [demo](https://johnmorrisdotca.github.io/tsunagi/): a connect-the-pairs puzzle.
  線をつなぐ論理パズル。

**Drawings / 図とイラスト**

- [Chizu](https://github.com/johnmorrisdotca/chizu) (地図), [demo](https://johnmorrisdotca.github.io/chizu/): maps of the world and its regions.
  世界と各地域の地図。
- [Dougu Sports](https://github.com/johnmorrisdotca/dougu-sports) (道具), [demo](https://johnmorrisdotca.github.io/dougu-sports/): sports emblems and gear as SVG.
  SVG のスポーツのエンブレムと用具。
- [Fuda Cards](https://github.com/johnmorrisdotca/fuda-cards) (札), [demo](https://johnmorrisdotca.github.io/fuda-cards/): frames for collectible cards.
  コレクション用のカード枠。
- [Hako Devices](https://github.com/johnmorrisdotca/hako-devices) (箱), [demo](https://johnmorrisdotca.github.io/hako-devices/): computer, phone and console drawings.
  コンピューター、携帯電話、ゲーム機の図。
- [Hata](https://github.com/johnmorrisdotca/hata) (旗), [demo](https://johnmorrisdotca.github.io/hata/): flags as SVG.
  SVG の旗。
- [Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests) (家紋), [demo](https://johnmorrisdotca.github.io/kamon-crests/): Japanese family crests as SVG.
  日本の家紋を SVG で。
- [Koyomi Calendars](https://github.com/johnmorrisdotca/koyomi-calendars) (暦), [demo](https://johnmorrisdotca.github.io/koyomi-calendars/): calendar icons and calendars as SVG.
  SVG のカレンダーアイコンと月間カレンダー。
- [Kyogijo Stadiums](https://github.com/johnmorrisdotca/kyogijo-stadiums) (競技場), [demo](https://johnmorrisdotca.github.io/kyogijo-stadiums/): sports venues drawn to scale.
  縮尺どおりに描いた競技場。
- [Senshu Jerseys](https://github.com/johnmorrisdotca/senshu-jerseys) (選手), [demo](https://johnmorrisdotca.github.io/senshu-jerseys/): sports jerseys and kits as SVG.
  SVG のスポーツ用ジャージとユニフォーム。
- [Taisen Brackets](https://github.com/johnmorrisdotca/taisen-brackets) (対戦), [demo](https://johnmorrisdotca.github.io/taisen-brackets/): tournament brackets as SVG.
  SVG のトーナメント表。

**Look-ups / 辞典・データ**

- [Bushu](https://github.com/johnmorrisdotca/bushu) (部首), [demo](https://johnmorrisdotca.github.io/bushu/): find a kanji by its parts.
  漢字を部品から探す。
- [Darekana](https://github.com/johnmorrisdotca/darekana) (誰かな), [demo](https://johnmorrisdotca.github.io/darekana/): Japanese family names looked up.
  日本の名字を調べる。
- [Jisho](https://github.com/johnmorrisdotca/jisho) (辞書), [demo](https://johnmorrisdotca.github.io/jisho/): Japanese words and kanji.
  日本語の単語と漢字。
- [Kinshu](https://github.com/johnmorrisdotca/kinshu) (金種), [demo](https://johnmorrisdotca.github.io/kinshu/): currencies, cash and exchange rates.
  通貨、現金、為替レート。
- [Kotoba](https://github.com/johnmorrisdotca/kotoba) (言葉), [demo](https://johnmorrisdotca.github.io/kotoba/): word lists and word-game rules.
  単語リストとことば遊びのルール。
- [Kuni](https://github.com/johnmorrisdotca/kuni) (国), [demo](https://johnmorrisdotca.github.io/kuni/): countries and their regions.
  世界の国と行政区画。
- [Meigen Sports](https://github.com/johnmorrisdotca/meigen-sports) (名言), [demo](https://johnmorrisdotca.github.io/meigen-sports/): sports quotations and history.
  スポーツの名言と歴史。
- [Nanori](https://github.com/johnmorrisdotca/nanori) (名乗り), [demo](https://johnmorrisdotca.github.io/nanori/): Japanese names for test data.
  テストデータ用の日本人の名前。

**Developer tools / 開発ツール**

- [REST in Pieces](https://github.com/spxis/rest-in-pieces) (レスト・イン・ピーシーズ), [demo](https://spxis.github.io/rest-in-pieces/): seeded test data and REST APIs.
  シード値で再現できるテストデータと REST API。
- [SumiLabu Client](https://github.com/johnmorrisdotca/sumilabu-client) (スミラブ・クライアント), [demo](https://johnmorrisdotca.github.io/sumilabu-client/): a ticket and telemetry client.
  チケットとテレメトリーのクライアント。
- [Tane](https://github.com/johnmorrisdotca/tane) (種), [demo](https://johnmorrisdotca.github.io/tane/): seeded random numbers.
  シード値で再現できる乱数。

**Fonts / フォント**

- [Asanova](https://github.com/johnmorrisdotca/asanova) (アサノヴァ), [demo](https://johnmorrisdotca.github.io/asanova/): a single-case Latin and kana display font.
  欧文大文字とかなの見出し用書体。
- [Dotastra](https://github.com/johnmorrisdotca/dotastra) (ドタストラ), [demo](https://johnmorrisdotca.github.io/dotastra/): an alphabet of bars and dots.
  棒と点だけのアルファベットのフォント。
- [Kamon Font](https://github.com/johnmorrisdotca/kamon-font) (家紋フォント), [demo](https://johnmorrisdotca.github.io/kamon-font/): Japanese family crests as a font. Not on npm yet.
  日本の家紋を収録したフォント。npm ではまだ公開していません。
- [Microma JP](https://github.com/johnmorrisdotca/michroma-jp) (ミクロマ), [demo](https://johnmorrisdotca.github.io/michroma-jp/): a wide Latin and kana display font.
  横長の欧文・かなの見出し用書体。
- [Moji Editor](https://github.com/johnmorrisdotca/moji-editor) (文字エディター), [demo](https://johnmorrisdotca.github.io/moji-editor/): an open-source glyph editor.
  フォントの字形を描くオープンソースのエディター。

**Space Program X**

- [Chikyu Earth](https://github.com/johnmorrisdotca/chikyu-earth) (地球), [demo](https://johnmorrisdotca.github.io/chikyu-earth/): a line-drawn globe.
  線画の地球儀。
- [Hoshi Stars](https://github.com/johnmorrisdotca/hoshi-stars) (星), [demo](https://johnmorrisdotca.github.io/hoshi-stars/): stars, constellations and sky maps.
  恒星、星座、星図。
- [Uchusen Rockets](https://github.com/johnmorrisdotca/uchusen-rockets) (宇宙船), [demo](https://johnmorrisdotca.github.io/uchusen-rockets/): rocket drawings and 3D views.
  ロケットの図と3D表示。
- [Wakusei Planets](https://github.com/johnmorrisdotca/wakusei-planets) (惑星), [demo](https://johnmorrisdotca.github.io/wakusei-planets/): the Sun, planets and moons.
  太陽、惑星、衛星。


**This package is Address Plus.** All the demos share one header and footer and link to each other.

**このパッケージは Address Plus です。** デモはすべて同じヘッダーとフッターを使っていて、どのデモからもほかのデモに移れます。
<!-- family:end -->

## Development / 開発

The project needs Node.js 26 (see `.nvmrc`) and pnpm 10.34.10. Biome lints the source, Vitest enforces V8 coverage floors, and Playwright checks the demo with screenshots and axe.

このプロジェクトには Node.js 26（`.nvmrc` を参照）と pnpm 10.34.10 が必要です。Biome がソースを検査し、Vitest が V8 のカバレッジの下限を守り、Playwright がデモをスクリーンショットと axe で確認します。

```sh
pnpm install
pnpm check          # lint, strict types, coverage, build, docs, schemas and packed examples
pnpm lint:fix       # apply safe Biome lint fixes
pnpm test:coverage  # run Vitest and enforce the coverage floors
pnpm test:demo      # Playwright browser tests, screenshots and axe
pnpm test:usage     # examples against the packed package
```

The owner starts the Release workflow from `main` after CI passes on the release commit. The workflow checks the package, tags the version and publishes it. [AGENTS.md](AGENTS.md) describes the release procedure.

リリースは、コミットの CI が通ったあと、所有者が `main` から Release ワークフローを始めます。ワークフローはパッケージを確認し、バージョンのタグを付けて公開します。手順は [AGENTS.md](AGENTS.md) にあります。

```sh
pnpm docs:site
pnpm docs:check
pnpm docs:legacy-check
pnpm docs:make
pnpm size --write
```

The shared generator runs imported examples. The native legacy check still holds every expected-answer comment and published declaration to the built package. `docs:make` refreshes the original complete Markdown API. Generated table comments can be refreshed offline with each writer's `--docs-only` option; no source data or upstream metadata is changed by that path.

共通の生成ツールは、読み込みのある例を実行します。従来の確認は、期待する答えのコメントと公開している型の宣言を、ビルドしたパッケージと照らし合わせます。`docs:make` は元の Markdown の API 全文を作り直します。生成した表のコメントは、各スクリプトの `--docs-only` でオフラインで更新でき、元のデータや出典の情報は変わりません。

## Contributing / 参加する

Contributions are welcome. Read the [project rules](AGENTS.md) for the work board and checks. Preserve country isolation and keep documentation and examples current with each change.

参加を歓迎します。作業の管理と確認の方法は[プロジェクトのルール](AGENTS.md)をご覧ください。国ごとの分離を保ち、変更に合わせてドキュメントと例も最新にしてください。

## Changes / 変更履歴

The [changelog](CHANGELOG.md) records shipped behavior and the current Unreleased documentation work. Versioning and publication follow the existing release procedure.

[変更履歴](CHANGELOG.md)には、リリースした変更と、未リリースのドキュメントの作業を記録しています。バージョンと公開は今の手順に従います。

## Licence / ライセンス

MIT License - see [LICENSE](LICENSE) file for details.

MIT ライセンスです。詳しくは [LICENSE](LICENSE) をご覧ください。
