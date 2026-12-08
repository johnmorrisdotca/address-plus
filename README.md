<p align="center"><a href="https://johnmorrisdotca.github.io/address-plus/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/thumbnail-dark.png"><img src="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/thumbnail.png" alt="address-plus: six addresses laid out the way their post offices ask, on labels." width="1200"></picture></a></p>

<h1 align="center">address-plus <sub>アドレスプラス</sub> — US and Canadian address parser</h1>

**Try it:** [the demo](https://johnmorrisdotca.github.io/address-plus/), in your browser with nothing to install · [Documentation](https://johnmorrisdotca.github.io/address-plus/docs/) · [Getting started](https://johnmorrisdotca.github.io/address-plus/docs/guides/getting-started.html) · [API reference](https://johnmorrisdotca.github.io/address-plus/api.html)

The demo parses, validates, formats, compares and cleans addresses in your browser. Paste a list from any of the fourteen supported countries and save the results as CSV, JSON, text, Markdown or SQL. You can also inspect the parts of a Japanese address or run all 3,689 corpus cases, including the known gaps. Tool inputs can appear in the page URL and copied tool links.

<p align="center"><img alt="TypeScript" src="https://img.shields.io/badge/types-TypeScript-2f5d4a"> <a href="https://johnmorrisdotca.github.io/address-plus/docs/api/main/index.html"><img alt="101.8 kB minified and gzipped" src="https://img.shields.io/badge/min%2Bgzip-101.8%20kB-2f5d4a"></a> <a href="https://www.npmjs.com/package/@johnmorrisdotca/address-plus#provenance"><img alt="Published with npm provenance" src="https://img.shields.io/badge/npm-provenance-2f5d4a"></a></p>

<table align="center">
<tr>
<td align="center" valign="top">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/hero-desk-dark.webp">
<img src="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/hero-desk-light.webp" alt="The demo on a desk, in English: the family header with its language chooser and theme switch, then the Parse panel and the Validate panel side by side." width="600">
</picture>
<br><em>The demo on a desk: each panel answers the example in its box, with the call that made it.</em>
</td>
<td align="center" valign="top">
<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/hero-phone-dark.webp">
<img src="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/hero-phone-light.webp" alt="The Parse panel on a phone, in Japanese: 住所の解析 (parseLocation), an example address and its fields." width="190">
</picture>
<br><em>On a phone, in Japanese, in the device's light or dark.</em>
</td>
</tr>
</table>

A TypeScript address parser and normalizer for the US, Canada and Japan, with [eleven opt-in country modules](docs/guides/country-modules.md). It supports Japanese script and romaji, Canadian English and French abbreviations, postal codes, facility names and parenthetical parsing. See the [parse-address migration guide](docs/MIGRATING_FROM_PARSE_ADDRESS.md) for compatible calls and differences in results.

## In 30 seconds

```ts
import { parseLocation } from "@johnmorrisdotca/address-plus";
console.log(parseLocation("1600 Pennsylvania Ave NW, Washington, DC 20500")?.state);
```

Parse locally, then choose the validator or formatter for your country. A parsed shape is not a delivery guarantee. The [getting started guide](docs/guides/getting-started.md) explains null results and country selection.

## Who it is for

For forms, imports and local tools that need structured address fields, known postal-region checks and country-specific formatting. Import the country modules you need. The optional form field bundles parsers for the US, Canada, Japan, Australia, France, Germany and the UK. Parsing uses no hosted lookup service.

## Features

### What's in it
- **US Address Parsing**: Reads USPS street types, directionals, secondary units and [documented address shapes](docs/TEST_COVERAGE.md#gap-analysis-united-states)
- **Canadian Address Parsing**: Canada Post bilingual support (English/French)
- **Japanese Address Parsing**: Addresses in Japanese (〒100-0005 東京都千代田区丸の内1丁目2番3号) or romaji (1-2-3 Marunouchi, Chiyoda-ku, Tokyo), with bundled prefecture, municipality and postal-prefix tables
- **The Netherlands, Spain, Italy and New Zealand**: `/nl`, `/es`, `/it` and `/nz` read `Keizersgracht 123A, 1015 CJ Amsterdam`, `Calle de Alcalá, 42, 3º B, 28014 Madrid`, `Via del Corso, 12/A, 00186 Roma RM` and `3/45 Dominion Road, Auckland 1024`, with postcode data from CBS and GeoNames
- **India, South Korea and Brazil**: `/in`, `/kr` and `/br` read Indian PIN codes, Korean addresses in Hangul or Latin letters, and Brazilian addresses with CEP and state ranges
- **Australia, France, Germany and the United Kingdom**: `/au` reads `3/12 Smith St, Parramatta NSW 2150` the Australia Post way, `/fr` reads `12 bis rue de la Paix, 75002 Paris` the La Poste way, `/de` reads `Hauptstraße 12a, 10115 Berlin` the Deutsche Post way, and `/gb` reads `Flat 2, 14 High Street, London NW9 0AA` the Royal Mail way, each with its own validator, formatter and postcode lookups
- **Facility Detection**: Extracts business/landmark names with various separators
- **Intersection Parsing**: Handles street intersections with multiple formats, and knows "Newfoundland and Labrador" is a province, not two streets
- **Postal Codes Know Their Region**: Finds the state or province a ZIP or postal code belongs to, lists the codes a region uses, and flags an address whose code names another region
- **Comprehensive Address Components**: Numbers, streets, units, cities, states, postal codes
- **Batch Processing**: Efficiently process multiple addresses with performance statistics
- **One Small Dependency**: `fast-levenshtein`, for fuzzy state and province names (kanji numerals are read with `@johnmorrisdotca/hikidashi`, bundled into the build)
- **TypeScript First**: Full type definitions included
- **parse-address Migration**: The same parser call names, with a snake-case option and [a guide to fields and differences in results](docs/MIGRATING_FROM_PARSE_ADDRESS.md)

## Use it in your project

### Install under another name

```sh
npm install address-parser@npm:@johnmorrisdotca/address-plus
```

```ts no-check
import { parseLocation } from "address-parser";
console.log(parseLocation("123 Main St, New York, NY 10001")?.zip);
```

### Install

```sh
# npm
npm install @johnmorrisdotca/address-plus

# pnpm
pnpm add @johnmorrisdotca/address-plus

# yarn
yarn add @johnmorrisdotca/address-plus
```

### Address field for a form

Use the [embed builder](https://johnmorrisdotca.github.io/address-plus/builder.html)
for a live preview and framework/HTML snippets. Import
`@johnmorrisdotca/address-plus/element/define`, then put
`<address-field country="CA" name="shipping-address" required></address-field>`
inside a form. It submits the raw text like a normal field and exposes parsed
results locally. The optional browser entry includes all seven country parsers;
the core and individual country imports remain separate. Read the
[field guide](docs/embeds.md) for host options, form reset/validity and private
frame messages. Validation checks format, not whether mail can be delivered.

### Usage

#### JavaScript (ES6+)

```js
import { parseLocation, parseIntersection } from "@johnmorrisdotca/address-plus";

// Parse a standard address
const result = parseLocation("123 Main Street, Anytown, NY 12345");
console.log(result);
// {
//   number: '123',
//   street: 'Main',
//   type: 'St',
//   city: 'Anytown',
//   state: 'NY',
//   zip: '12345',
//   zipValid: true,
//   country: 'US'
// }

// Parse address with facility name
const facility = parseLocation("Empire State Building, 350 5th Avenue, New York NY 10118");
console.log(facility);
// {
//   place: 'Empire State Building',
//   number: '350',
//   street: '5th',
//   type: 'Ave',
//   city: 'New York',
//   state: 'NY',
//   zip: '10118',
//   zipValid: true,
//   country: 'US'
// }

// Parse intersection
const intersection = parseIntersection("Main St & Broadway, New York NY");
console.log(intersection);
// {
//   street1: 'Main',
//   type1: 'St',
//   street2: 'Broadway',
//   type2: '',
//   city: 'New York',
//   state: 'NY'
// }
```

#### TypeScript

```ts
import { parseLocation, parseIntersection, type ParsedAddress, type ParsedIntersection } from "@johnmorrisdotca/address-plus";

// Typed address parsing
const address: ParsedAddress | null = parseLocation("1600 Pennsylvania Ave NW, Washington DC 20500");

if (address && "street" in address) {
  // TypeScript knows this is a standard address, not an intersection
  console.log(`Number: ${address.number}`);
  console.log(`Street: ${address.street} ${address.type}`);
  console.log(`City: ${address.city}, ${address.state} ${address.zip}`);
}

// Typed intersection parsing
const intersection: ParsedIntersection | null = parseIntersection("5th St and Broadway");

if (intersection) {
  console.log(`Intersection: ${intersection.street1} & ${intersection.street2}`);
}

// Canadian address with types
const canadianAddress = parseLocation("123 Rue Saint-Jacques, Montréal QC H3C 1G1");
console.log(canadianAddress);
// {
//   number: '123',
//   street: 'Saint-Jacques',
//   type: 'Rue',
//   city: 'Montréal',
//   state: 'QC',
//   zip: 'H3C 1G1',
//   zipValid: true,
//   country: 'CA'
// }
```

#### Node.js (CommonJS)

```js
const { parseLocation, parseIntersection } = require("@johnmorrisdotca/address-plus");

// Parse addresses in Node.js
const address = parseLocation("456 Oak Street, Suite 100, Boston MA 02101");
console.log(address);
// {
//   number: '456',
//   street: 'Oak',
//   type: 'St',
//   secUnitType: 'Suite',
//   secUnitNum: '100',
//   unit: 'Suite 100',
//   city: 'Boston',
//   state: 'MA',
//   zip: '02101',
//   zipValid: true,
//   country: 'US'
// }

// Batch processing
const addresses = [
  "123 Main St, New York NY 10001",
  "456 Broadway Ave, Los Angeles CA 90210",
  "789 First Street, Chicago IL 60601",
];

const parsed = addresses.map((addr) => parseLocation(addr));
console.log(parsed);
```

## Every way to use it

Each is a tested file in [`examples/`](./examples) (`pnpm test:usage`), with a guide in English and Japanese: [script tag](./docs/guides/html-and-cdn.md), [Vite and webpack](./docs/guides/bundlers.md), [React, Vue, Svelte, Angular](./docs/guides/frameworks.md), [iframe of the embed page](./docs/guides/embed-in-an-iframe.md), [TypeScript and Node](./docs/guides/typescript-and-node.md).

## Examples

### US Addresses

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

### Canadian Addresses

```js
import { parseLocation } from "@johnmorrisdotca/address-plus";

// English format
parseLocation("123 Main Street, Toronto ON M5V 1A1");

// French format
parseLocation("456 Rue Saint-Jacques, Montréal QC H3C 1G1");

// Bilingual
parseLocation("789 Avenue des Pins Ouest, Montréal QC H2W 1S6");
```

### Intersections

```js
import { parseIntersection } from "@johnmorrisdotca/address-plus";

// Various intersection formats
parseIntersection("Main St & Broadway");
parseIntersection("5th Street and Park Avenue");
parseIntersection("Highway 101 & Interstate 280");
```

### Parse a list

```ts
import { parseLocationsBatch } from "@johnmorrisdotca/address-plus";
const batch=parseLocationsBatch(["123 Main St, New York, NY 10001", ""]);
console.log(batch.results.length,batch.errors.length);
```

### Use a country module

```ts
import { parseLocation } from "@johnmorrisdotca/address-plus";
import { france } from "@johnmorrisdotca/address-plus/fr";
console.log(parseLocation("12 bis rue de la Paix, 75002 Paris",{countries:[france]})?.numberExtension);
```

### Show an address field

```html
<script type="module">
  import "@johnmorrisdotca/address-plus/element/define";
</script>
<form><address-field name="shipping-address" country="CA" required></address-field></form>
```

### React with the native element

```jsx no-check
import { createElement } from "react";
import "@johnmorrisdotca/address-plus/element/define";
export function ShippingAddress(){return createElement("address-field",{name:"shipping-address",country:"CA",required:""});}
```

### Vue with the native element

```vue
<script setup>
import "@johnmorrisdotca/address-plus/element/define";
</script>
<template><address-field name="shipping-address" country="CA" required /></template>
```

Configure Vue's `compilerOptions.isCustomElement` to recognize `address-field`. Keep raw values in trusted form/host code; public field events contain counts and status.

### Svelte with the native element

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
<br><em>The parse panel keeps input, fields and the native call together.</em>

<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/validate-desk-dark.webp">
<img src="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/validate-desk-light.webp" alt="The validation panel showing known postal-region findings" width="600">
</picture>
<br><em>The validator distinguishes errors from warnings.</em>

<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/format-desk-dark.webp">
<img src="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/format-desk-light.webp" alt="The format panel showing native postal address lines" width="600">
</picture>
<br><em>The formatter chooses the selected country’s postal layout.</em>


<picture>
<source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/compare-desk-dark.webp">
<img src="https://raw.githubusercontent.com/johnmorrisdotca/address-plus/main/docs/images/compare-desk-light.webp" alt="The compare panel showing native similarity and field differences for two addresses" width="600">
</picture>
<br><em>The compare panel keeps each input and the detailed native verdict visible.</em>

## API

The [documentation](https://johnmorrisdotca.github.io/address-plus/docs/) supplies paired guides, checked imports, local search and individual export pages. The [API index](https://johnmorrisdotca.github.io/address-plus/api.html) retains its old anchors.

The [full API reference](docs/api.md) covers the root, all country entries and both field entries, with signatures, parameters, return values and worked examples. The same TSDoc ships in the type definitions, so your editor shows it on hover.

### `parseLocation(address: string, options?: ParseOptions): ParsedAddress | null`

Parses a single address string into structured components.

**Parameters:**

- `address` (string): The address string to parse
- `options` (`ParseOptions`): Controls country selection, field names and parsing behavior

**Returns:**

- `ParsedAddress | null`: Parsed address object or null if parsing fails

### `parseIntersection(intersection: string, options?: ParseOptions): ParsedIntersection | null`

Parses a street intersection string into structured components.

**Parameters:**

- `intersection` (string): The intersection string to parse
- `options` (`ParseOptions`): Parsing options, including strict postal-code handling

**Returns:**

- `ParsedIntersection | null`: Parsed intersection object or null if parsing fails

### Migrating from parse-address

`parseLocation`, `parseAddress`, `parseIntersection` and `parseInformalAddress` keep their names. `{ useSnakeCase: true }` gives parse-address's `sec_unit_type` and `sec_unit_num`. [Migrating from parse-address](docs/MIGRATING_FROM_PARSE_ADDRESS.md) maps the calls and fields and shows where results differ.

### Address Components

The parser returns structured objects with the following possible fields:

#### Standard Address Fields

| Field           | Description                  | Example                                           |
| --------------- | ---------------------------- | ------------------------------------------------- |
| `number`        | House/building number        | `"123"`, `"123 1/2"`, `"N95W18855"`               |
| `prefix`        | Directional prefix           | `"N"`, `"SE"`, `"NW"`                             |
| `street`        | Street name                  | `"Main"`, `"Broadway"`, `"Martin Luther King Jr"` |
| `type`          | Street type (abbreviated)    | `"St"`, `"Ave"`, `"Blvd"`, `"Dr"`                 |
| `suffix`        | Directional suffix           | `"N"`, `"SW"`, `"E"`                              |
| `secUnitType`   | Secondary unit type          | `"Apt"`, `"Suite"`, `"Unit"`, `"#"`               |
| `secUnitNum`    | Secondary unit number        | `"4B"`, `"100"`, `"C-22"`                         |
| `city`          | City name                    | `"New York"`, `"Los Angeles"`                     |
| `state`         | State/province (abbreviated) | `"NY"`, `"CA"`, `"QC"`, `"ON"`                    |
| `zip`           | ZIP/postal code              | `"10001"`, `"90210"`, `"H3C 1G1"`                 |
| `plus4`         | ZIP+4 extension              | `"1234"`                                          |
| `country`       | Country code                 | `"US"`, `"CA"`                                    |
| `place`         | Facility/landmark name       | `"Empire State Building"`, `"Central Park"`       |

#### Intersection Fields

| Field     | Description        | Example      |
| --------- | ------------------ | ------------ |
| `street1` | First street name  | `"Main"`     |
| `type1`   | First street type  | `"St"`       |
| `street2` | Second street name | `"Broadway"` |
| `type2`   | Second street type | `"Ave"`      |
| `city`    | City name          | `"New York"` |
| `state`   | State/province     | `"NY"`       |
| `zip`     | ZIP/postal code    | `"10001"`    |

#### Record-list downloads

The demo saves bulk address tables as Markdown tables or executable SQL beside CSV and JSON. See [formats and database import](docs/list-downloads.md), including the MySQL settings.

### ZIP Code & Postal Code Handling

The parser extracts ZIP/postal codes from addresses and provides validation information:

#### US ZIP Codes

```js
import assert from "node:assert/strict";
import { parseLocation, validatePostalCode } from "@johnmorrisdotca/address-plus";

// Standard 5-digit ZIP
assert.equal(parseLocation("123 Main St, New York NY 12345")?.zip, "12345");

// ZIP+4 with or without a hyphen
for (const code of ["12345-6789", "123456789"]) {
  const address = parseLocation(`123 Main St, New York NY ${code}`);
  assert.equal(address?.zip, "12345");
  assert.equal(address?.plus4, "6789");
  assert.equal(address?.zipValid, true);
}

// Validate the entire string when you have a separate postal-code field
assert.equal(validatePostalCode("123").isValid, false);
assert.equal(validatePostalCode("1234567").isValid, false);
```

#### Canadian Postal Codes

```js
import assert from "node:assert/strict";
import { parseLocation, validatePostalCode } from "@johnmorrisdotca/address-plus";

// All three input forms normalize to a space
for (const code of ["M5V 1A1", "M5V1A1", "M5V-1A1"]) {
  const address = parseLocation(`123 Main St, Toronto ON ${code}`);
  assert.equal(address?.country, "CA");
  assert.equal(address?.zip, "M5V 1A1");
  assert.equal(address?.zipValid, true);
}
assert.equal(validatePostalCode("ABC123").isValid, false);
```

#### Validation Fields

The parser provides these validation-related fields:

| Field      | Description                                | Example                         |
| ---------- | ------------------------------------------ | ------------------------------- |
| `zip`      | ZIP or postal code extracted by the parser | `"12345"`, `"M5V 1A1"`          |
| `plus4`    | ZIP+4 extension (US only)                  | `"6789"`                        |
| `zipValid` | Whether ZIP/postal follows standard format | `true`, `false`                 |
| `country`  | Detected country based on format           | `"US"`, `"CA"`                  |

#### Format Standards

**Valid US ZIP formats:**

- 5 digits: `12345`
- ZIP+4: `12345-6789` or `123456789`

**Canadian postal-code input forms:**

- Standard: `A1A 1A1` (letter-digit-letter space digit-letter-digit)
- No separator or a hyphen: `A1A1A1` or `A1A-1A1` (normalized to `A1A 1A1`)

`zipValid` describes the code the parser extracted. When the postal code is a separate input, pass the full value to `validatePostalCode` to check its shape.

#### Which Region A Code Belongs To

A Canadian postal code's first letter, and a US ZIP code's first three digits, name the province or state they belong to. The lookups go both ways:

```js
import {
  getProvinceFromPostalCode,
  getStateFromZip,
  getPostalPrefixesForProvince,
  getZipPrefixesForState,
} from "@johnmorrisdotca/address-plus";

getProvinceFromPostalCode("R8M 8G0"); // 'MB'
getStateFromZip("90210"); // 'CA'
getStateFromZip("24926-5858"); // 'WV'

// Every code starting with one of these belongs to that region.
getPostalPrefixesForProvince("QC"); // ['G', 'H', 'J']
getPostalPrefixesForProvince("NU"); // ['X0A', 'X0B', 'X0C'] (the territories share X)
getZipPrefixesForState("RI"); // ['028', '029']
getZipPrefixesForState("GU"); // ['96910', …, '96932'] (five digits where a region owns part of a block)
```

`validateAddress` uses them: an address whose code belongs to another region gets a `POSTAL_REGION_MISMATCH` warning, or an error with `strictPostalValidation: true`.

```js
import { validateAddress } from "@johnmorrisdotca/address-plus";

validateAddress("1 Main St, Beverly Hills, NY 90210").warnings;
// [{ field: 'zip', code: 'POSTAL_REGION_MISMATCH', message: 'ZIP code 90210 belongs to CA, not NY', severity: 'warning' }]
```

### Japanese Addresses

`parseLocation` reads a Japanese address written either way it is usually written, and returns the same fields for both:

```js
import { parseLocation } from "@johnmorrisdotca/address-plus";

// In Japanese, from the largest part to the smallest
parseLocation("〒100-0005 東京都千代田区丸の内1丁目2番3号 サンプルビル5階");

// In romaji, in English order
parseLocation("Sample Bldg 5F, 1-2-3 Marunouchi, Chiyoda-ku, Tokyo 100-0005, Japan");

// Both give
// {
//   country: 'JP', postalCode: '100-0005',
//   prefecture: '東京都', prefectureCode: '13', prefectureRomaji: 'Tokyo',
//   municipality: '千代田区', municipalityCode: '13101', municipalityRomaji: 'Chiyoda-ku',
//   town: '丸の内' (or 'Marunouchi'), chome: '1', ban: '2', go: '3', block: '1-2-3',
//   building: 'サンプルビル' (or 'Sample Bldg'), floor: '5',
//   ...and the shared fields below
// }
```

An address is read as Japanese when it is in Japanese script, ends with Japan, or names a prefecture beside a Japanese postal code (`NNN-NNNN`), a romaji designator (`-ku`, `-shi`, `-ken`) or a municipality written with an English word (`Chiyoda City`). A US or Canadian address that only mentions a Japanese place, such as `100 Tokyo Ave, Brooklyn, NY 11201`, is still read as US or Canadian. `{ country: "JP" }` skips the detection.

The parser reads what people actually type:

- full-width digits and letters (`１－２－３`, `５Ｆ`), half-width katakana, every kind of dash (the hyphens, dashes and minus signs, `ー` and `ｰ`, the box-drawing `─` and `━`), while a `ー` inside a name such as ハーバー stays;
- the block as `1丁目2番3号`, `1-2-3`, `1の2の3`, `一丁目二番三号`, `一-二-三`, `2番地3`, Sakai's `3丁1番9号` or a lone `488`, a fourth number or one after a further dash as the room (`2-3-10-107`, `6番23-2`), and a lettered go (`14-イ22`); kanji numerals that belong to a name (三番町, 麻布十番, 北一条西, 二階堂) are left alone, as is a town whose name holds a number (和歌山市7番町);
- Kyoto's street directions (`寺町通御池上る上本能寺前町488`), reported apart from the town in `streetDirections`;
- Hokkaido's grid towns (`北1条西2丁目`, `6条通9丁目`), the `条` kept in the town;
- a postal code after 〒 or not, with or without its hyphen, at the start or the end;
- 日本 or Japan at either end;
- a prefecture left out (千代田区丸の内1-2-3 is in Tokyo) or written without its designator (東京千代田区, 千葉市川市);
- a designated city without its ward (大阪市, Sapporo), a ward with only its prefecture (大阪府北区), a town or village without its district (当別町 for 石狩郡当別町), and spaces inside any of them (京都市 下京区);
- 巿 typed for 市, and `ヶ` or an old kanji in a municipality's name (鎌ケ谷市, 飛驒市);
- romaji with or without macrons, with `-to`, `-do`, `-fu`, `-ken`, `Prefecture`, `Pref.`, `City` or `Metropolis`, in English order or Japanese order, on one line or several;
- a building, its floor (`5階`, `5F`, `地下1階`) and its room (`501号室`, or `501号` after a building name).

#### Fields

| Field                | Example                       | Meaning                                                       |
| -------------------- | ----------------------------- | ------------------------------------------------------------- |
| `postalCode`         | `100-0005`                    | 郵便番号, always written `NNN-NNNN`                           |
| `prefecture`         | `東京都`                      | 都道府県, the official name                                   |
| `prefectureCode`     | `13`                          | JIS X 0401 code, `01` (Hokkaido) to `47` (Okinawa)            |
| `prefectureRomaji`   | `Tokyo`                       | The name English addresses use                                |
| `municipality`       | `千代田区`                    | 市区町村, with the district for a town or village (石狩郡当別町) |
| `municipalityCode`   | `13101`                       | JIS X 0402 code                                               |
| `municipalityRomaji` | `Chiyoda-ku`                  | Romaji with its designators: `Sapporo-shi Chuo-ku`            |
| `streetDirections`   | `寺町通御池上る`              | Kyoto's street directions (通り名) written before the town    |
| `town`               | `丸の内`                      | 町名 or 大字, without the chome; as written                   |
| `chome`              | `1`                           | 丁目                                                          |
| `ban`                | `2`                           | 番 or 番地                                                    |
| `go`                 | `3`                           | 号                                                            |
| `block`              | `1-2-3`                       | The numbered block as one string                              |
| `building`           | `サンプルビル`                      | The building's name                                           |
| `floor`              | `5`                           | 階; `B1` for a basement floor                                 |
| `room`               | `501`                         | 号室                                                          |

Two numbers straight after a town are read as ban and go: `寿町2-31` is 2番31号, and `大字下里12-3` is 12番地3. They could be a chome and a ban (`丸の内1-2` for 1丁目2番), but almost never are: of the 907 addresses in Geolonia's test set that end in a bare pair after the town, 899 are ban and go, since a person in a town of chome writes all three numbers. A chome written as such (`1丁目2-3`) is kept. Three numbers are chome, ban and go, unless the town is named with 大字 or 字 or the first number is 100 or more, and then ban, go and a room. `block` is the same either way, so read `block` when the parts must be certain.

The Japanese corpus (`test-data/corpus/japan/`, 1,118 cases from Geolonia's tests and original shapes) is described in [docs/TEST_COVERAGE.md](docs/TEST_COVERAGE.md#the-japanese-corpus), with the 12 cases still wrong and why.

The shared fields are filled too, so the rest of the library treats the address like any other:

| Shared field | Holds for Japan                    |
| ------------ | ---------------------------------- |
| `country`    | `JP`                               |
| `state`      | the prefecture's JIS code (`13`)   |
| `city`       | the municipality (`千代田区`)      |
| `street`     | the town (`丸の内`)                |
| `number`     | the block (`1-2-3`)                |
| `zip`        | the postal code (`100-0005`)       |
| `place`      | the building (`サンプルビル`)            |

`{ useSnakeCase: true }` gives the Japanese fields in snake_case as well: `postal_code`, `prefecture_code`, `municipality_romaji`.

#### Formatting

```js
import { formatJapanese, formatJapaneseEnglish, parseLocation } from "@johnmorrisdotca/address-plus";

const address = parseLocation("〒100-0005 東京都千代田区丸の内1丁目2番3号 サンプルビル5階");

formatJapanese(address);
// 〒100-0005
// 東京都千代田区丸の内1-2-3
// サンプルビル5階

formatJapanese(address, { blockStyle: "markers" }); // ...丸の内1丁目2番3号
formatJapanese(address, { multiline: false, includePostalCode: false }); // 東京都千代田区丸の内1-2-3 サンプルビル5階

formatJapaneseEnglish(parseLocation("Sample Bldg 5F, 1-2-3 Marunouchi, Chiyoda-ku, Tokyo 100-0005"));
// Sample Bldg 5F, 1-2-3 Marunouchi, Chiyoda-ku, Tokyo 100-0005, Japan
```

`formatJapaneseEnglish` writes the prefecture and municipality in romaji from the tables, whichever script the address came in, with a ward before its city (`Chuo-ku, Sapporo-shi`). The town and building have no romaji in the tables, so they are written as they were parsed: from an address in Japanese they stay in Japanese (`サンプルビル 5F, 1-2-3 丸の内, Chiyoda-ku, Tokyo 100-0005, Japan`). A municipality the tables do not know keeps the name it was written with.

`formatJapanese` writes the prefecture and municipality in kanji from the tables. A town or building parsed from romaji is kept in romaji and set off with spaces, so the scripts do not run together: `東京都千代田区 Marunouchi 1-2-3`, then `Sample Bldg 5階`. With `blockStyle: "markers"`, a block in a town of numbered blocks (住居表示) is written `1丁目2番3号` or `4番2号`, a lone number `488番地`, and a land lot (地番) with no chome, in a town named with 大字 or 字 or with a first number of 100 or more, `12番地3`, since a 号 there would be wrong.

#### Validation

`validateAddress` checks a Japanese address against the tables:

| Code                               | Severity                                              | When                                                         |
| ---------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------ |
| `POSTAL_REGION_MISMATCH`           | warning; error with `strictPostalValidation: true`    | The postal code delivers to another prefecture               |
| `UNRECOGNIZED_POSTAL_CODE`         | warning; error with `strictPostalValidation: true`    | No Japanese postal code begins with its first three digits   |
| `INVALID_POSTAL_FORMAT`            | warning; error with `strictPostalValidation: true`    | The postal code is not `NNN-NNNN`                            |
| `MUNICIPALITY_PREFECTURE_MISMATCH` | warning                                               | The municipality is in another prefecture than the one named |
| `UNRECOGNIZED_MUNICIPALITY`        | warning                                               | The municipality is not in the tables                        |
| `AMBIGUOUS_MUNICIPALITY`           | warning                                               | Two prefectures have a municipality of that name (府中市), and neither a prefecture nor a postal code says which |

```js
import { validateAddress } from "@johnmorrisdotca/address-plus";

validateAddress("〒530-0001 東京都千代田区丸の内1-2-3").warnings;
// [{ field: 'zip', code: 'POSTAL_REGION_MISMATCH', message: 'Postal code 530-0001 belongs to 大阪府, not 東京都', severity: 'warning' }]

validateAddress("東京都大阪市北区梅田1-1").warnings;
// [{ field: 'city', code: 'MUNICIPALITY_PREFECTURE_MISMATCH', message: '大阪市北区 is in 大阪府, not 東京都', ... }, ...]
```

When the prefecture written and the municipality disagree, the parser keeps both as written and leaves the judgement to validation. The municipality findings stay warnings even in strict mode, since the tables can trail a merger of municipalities.

#### Lookups

```js
import {
  findMunicipalitiesByName,
  findMunicipalitiesByRomaji,
  findPrefecture,
  getPostalPrefixesForPrefecture,
  getPrefectureFromJapanesePostalCode,
} from "@johnmorrisdotca/address-plus";

findPrefecture("Osaka Prefecture"); // { code: '27', name: '大阪府', kana: 'オオサカフ', romaji: 'Osaka-fu' }
getPrefectureFromJapanesePostalCode("100-0005"); // '13'
getPostalPrefixesForPrefecture("沖縄県"); // ['900', '901', …, '907'] (a JIS code or romaji works too)
findMunicipalitiesByRomaji("Chuo-ku, Sapporo"); // [札幌市中央区]
findMunicipalitiesByName("府中市"); // [Tokyo's 府中市, Hiroshima's 府中市]
```

The tables are exported as `JP_PREFECTURES`, `JP_MUNICIPALITIES`, `JP_DESIGNATED_CITIES` (the twenty cities with wards, which the parser accepts without a ward), `JP_POSTAL_PREFIXES` and `JP_POSTAL_EXCEPTIONS` (the 236 codes that belong to another prefecture than the rest of their three-digit prefix).

#### Japan Only

`@johnmorrisdotca/address-plus/jp` is the Japanese module on its own: the parser, the formatters, `validateJapaneseAddress`, the lookups and the tables, without the US and Canadian parser.

```js
import { formatJapaneseEnglish, parseJapaneseAddress } from "@johnmorrisdotca/address-plus/jp";

formatJapaneseEnglish(parseJapaneseAddress("2-1 Kasumigaseki 1-chome, Chiyoda-ku, Tokyo"));
// 1-2-1 Kasumigaseki, Chiyoda-ku, Tokyo, Japan
```

#### Data

The tables in `src/constants/jp/` are generated, and `pnpm data:jp` regenerates them:

- prefectures and municipalities, with their JIS codes, readings and romaji, from Geolonia 住所データ (MIT), [github.com/geolonia/japanese-addresses](https://github.com/geolonia/japanese-addresses);
- the prefecture each postal code delivers to, from Japan Post's postal code file (KEN_ALL.CSV) through [jp-postal](https://www.npmjs.com/package/jp-postal) (MIT);
- kanji numerals are read with [hikidashi](https://www.npmjs.com/package/@johnmorrisdotca/hikidashi) (MIT), bundled into the build.

Hamamatsu City supplies the current ward names and codes from its 1 January 2024 reorganisation. Chuo Ward (中央区) is `22138`, Hamana Ward (浜名区) is `22139`, and Tenryu Ward (天竜区) is `22140`. The six retired ward names still parse with their historical codes. [Ward reorganisation](https://www.city.hamamatsu.shizuoka.jp/kikaku/kuseido/index.html) · [Municipality codes](https://www.city.hamamatsu.shizuoka.jp/ksh/imf/tkdk.html)

浜松市の2024年1月1日の区再編後の区名とコードに対応しています。中央区は`22138`、浜名区は`22139`、天竜区は`22140`です。廃止された6区の名称も、旧コードで読み取れます。[区再編](https://www.city.hamamatsu.shizuoka.jp/kikaku/kuseido/index.html)・[地方公共団体コード](https://www.city.hamamatsu.shizuoka.jp/ksh/imf/tkdk.html)

### Australian, French, German and British Addresses

Australia, France, Germany and the United Kingdom are modules of their own, so they cost only the callers who import them. Each has
its own parser, validator, formatter and comparer, and a module object to hand to `parseLocation` and
`validateAddress`, which then read its addresses beside the US, Canadian and Japanese ones:

```js
import { parseLocation, validateAddress } from "@johnmorrisdotca/address-plus";
import { australia } from "@johnmorrisdotca/address-plus/au";
import { france } from "@johnmorrisdotca/address-plus/fr";
import { germany } from "@johnmorrisdotca/address-plus/de";
import { unitedKingdom } from "@johnmorrisdotca/address-plus/gb";

const countries = [australia, france, germany, unitedKingdom];

parseLocation("3/12 Smith St, Parramatta NSW 2150", { countries });
// { secUnitType: 'Unit', secUnitNum: '3', number: '12', street: 'Smith', type: 'St',
//   city: 'Parramatta', state: 'NSW', zip: '2150', zipValid: true, country: 'AU' }

parseLocation("Flat 2, Rose Court, 14 High St, Kingsbury, London NW9 0AA", { countries });
// { secUnitType: 'Flat', secUnitNum: '2', building: 'Rose Court', number: '14', street: 'High', type: 'Street',
//   locality: 'Kingsbury', city: 'London', zip: 'NW9 0AA', zipValid: true, nation: 'ENG', country: 'GB' }

parseLocation("Résidence Les Lilas, Apt 12, 4 bis av. des Écoles, 31000 Toulouse", { countries });
// { building: 'Résidence Les Lilas', secUnitType: 'Appartement', secUnitNum: '12', number: '4', numberExtension: 'bis',
//   type: 'Avenue', street: 'des Écoles', city: 'Toulouse', state: '31', zip: '31000', zipValid: true, country: 'FR' }

parseLocation("c/o Weber, Hinterhaus, Kastanienallee 4b, 10435 Berlin", { countries });
// { careOf: 'Weber', building: 'Hinterhaus', street: 'Kastanienallee', number: '4B', city: 'Berlin',
//   state: 'BE', zip: '10435', zipValid: true, country: 'DE' }

parseLocation("12 Smith St, Parramatta", { country: "AU", countries }); // the hint: read as Australian
validateAddress("1 Main St, Sydney VIC 2000", { countries }).warnings[0].message;
// 'Postcode 2000 belongs to NSW, not VIC'
```

With no hint, an address is Australian when it ends with a state and an Australian postcode (or `Australia`; after
`WA` the postcode must be Western Australia's, so `Seattle, WA 9810` stays American), and British when it holds a
postcode in Royal Mail's grammar near its end, or ends with the United Kingdom or a nation. A Canadian postal code is
never taken for a British one: it ends in a digit. A French address is told by its country at the end, a CEDEX, an arrondissement,
or a last line of a postcode whose number names a department and a commune (`75008 Paris`) beside a French type of voie (`rue`, `avenue`,
`chemin`), a box or a lieu-dit; a US ZIP code follows its state, so `New York, NY 10036` stays American. A German address is told
by Germany or Deutschland at its end, or a last line of a postcode and a place beside a street that ends in a German suffix
and is followed by its number (`Hauptstraße 12`, `Am Markt 5`), a Postfach or a Packstation: a French street begins with its
number, so the two never meet. Without `countries`, nothing changes. When the country is known, pass
it: the hint is the reliable path. [docs/COUNTRIES.md](docs/COUNTRIES.md) has the design, the detection rules, the
fields each country fills and where its data comes from.

#### Australia

```js
import {
  formatAustraliaPost,
  getStatesForAustralianPostcode,
  parseAustralianAddress,
  validateAustralianAddress,
} from "@johnmorrisdotca/address-plus/au";

const address = parseAustralianAddress("Level 6, 51 Jacobson Street, Brisbane Qld 4000");
formatAustraliaPost(address).lines; // ['LEVEL 6 51 JACOBSON ST', 'BRISBANE QLD 4000']
formatAustraliaPost(parseAustralianAddress("Unit 3, 12 Smith St, Parramatta NSW 2150"), { unitStyle: "slash" }).lines;
// ['3/12 SMITH ST', 'PARRAMATTA NSW 2150']
getStatesForAustralianPostcode("2620"); // ['NSW', 'ACT']: Queanbeyan, and suburbs of Canberra
```

It reads a unit before a slash (`3/12`) or with its type (`Unit 3`, `U3`, `Shop 5`, `Suite 2.01`), a level (`Level 6`,
`L6`, `Ground Floor`), a lot (`Lot 12`), a range (`12-14`), a building's name, and the postal deliveries `PO Box`,
`GPO Box`, `Locked Bag`, `Private Bag`, `RMB`, `RSD`, `RMS`, `CMB`, `CMA`, `CPA`, `MS` and `Care PO`. Street types come
back as AS4590's abbreviations (`St`, `Pde`, `Cres`). The validator checks the postcode against Australia Post's
blocks for each state, and lets a postcode that crosses a border (from the Australian Bureau of Statistics' Postal
Areas, CC BY 4.0) pass with either state. The formatter writes Australia Post's layout: the last two lines in capitals,
the unit and level before the number.

#### The United Kingdom

```js
import {
  formatRoyalMail,
  getNationFromUKPostcode,
  parseUKAddress,
  parseUKPostcode,
} from "@johnmorrisdotca/address-plus/gb";

formatRoyalMail(parseUKAddress("10 Downing St, London, sw1a2aa")).lines; // ['10 Downing Street', 'LONDON', 'SW1A 2AA']
parseUKPostcode("ec1a1bb"); // { postcode: 'EC1A 1BB', outward: 'EC1A', inward: '1BB', area: 'EC', district: 'EC1A', ... }
getNationFromUKPostcode("CH5 1AA"); // 'WLS': CH5 is in Wales, though most of CH is in England
parseUKAddress("12 Bath Street, St Helier JE2 4ST").country; // 'JE': Jersey uses Royal Mail's postcodes but is not the UK
```

It reads the parts of Royal Mail's Postcode Address File: a flat (`Flat 2`, Glasgow's `Flat 2/1`) or a named part of
a building (`Basement Flat`), a floor, the building's name, the number, a dependent thoroughfare, the thoroughfare (its
descriptor in full, `Street` for `St`), the dependent localities, the post town, a county and the postcode, wherever it
is written; `BFPO 105` and `GIR 0AA` too. The validator checks the postcode's grammar (the letters each place allows),
its area, and in Great Britain its district against Ordnance Survey's Code-Point Open (OGL v3; contains Royal Mail data
© Royal Mail copyright and database right 2026). Northern Ireland's districts are not in the open data, so a BT postcode
is checked to its area only.

#### France

```js
import {
  formatLaPoste,
  getDepartmentFromFrenchPostcode,
  parseFrenchAddress,
  parseFrenchPostcode,
  validateFrenchAddress,
} from "@johnmorrisdotca/address-plus/fr";

const address = parseFrenchAddress("Chez Mme Martin, Apt 5, 2e étage, 15 bis rue d'Aboukir, Les Granges, BP 12, 69003 Lyon 3e");
formatLaPoste(address).lines;
// ['CHEZ MME MARTIN', 'APPARTEMENT 5 ETAGE 2', '15 BIS RUE D ABOUKIR', 'LES GRANGES', 'BP 12', '69003 LYON']
getDepartmentFromFrenchPostcode("20200"); // '2B': Corsica's 20 is split between 2A and 2B at 20200
parseFrenchPostcode("98714"); // { postcode: '98714', place: '987', country: 'PF', known: true }
validateFrenchAddress(parseFrenchAddress("12 rue de la Paix, 75099 Paris")).warnings[0].message;
// "Postcode 75099 is not in La Poste's base officielle"
```

It reads the lines of La Poste's layout: who the address is care of (`Chez`), an apartment or a door (`Appartement 12`,
`Apt 12`, `Porte 3`, `Bureau 21`), a floor (`3e étage`, `Rez-de-chaussée`), a staircase, an entrance, the building, the
residence or the zone (`Résidence Les Lilas`, `Bât. A`, `Zone industrielle Nord`), the number with its extension
(`12 bis`, `12 B`, `12-14`), the type of voie (first, as French has it: `rue`, `av.`, `bd`, `chemin`, `impasse`,
`rond-point`, and thirty more, in full in `type`) and its name, a lieu-dit, a box (`BP 12`, `CS 30001`, `TSA 90001`),
and the line of the postcode, the commune and its CEDEX or arrondissement (`75008 PARIS CEDEX 08`, `Lyon 3e`); `F-75008`
too. The overseas departments (971 to 976) read as France with their three-digit code in `state`; Monaco and the overseas
collectivities (Saint-Pierre-et-Miquelon, Saint-Barthélemy, Saint-Martin, Wallis-et-Futuna, French Polynesia, New
Caledonia) are La Poste's too and read with their own country codes. The validator checks the postcode against the 6,328
in La Poste's base officielle (Licence Ouverte 2.0), which names its department; it skips that check for an address with
a CEDEX, whose code the base does not list. The formatter writes La Poste's lines in capitals without accents or
punctuation (`keepAccents: true` keeps the accents). The 101 departments and their regions are INSEE's (Licence Ouverte
2.0). No commune name or street name of France is in the package: the commune beside a postcode is not checked against
it, and a street is whatever follows the type of voie.

#### Germany

```js
import {
  formatDeutschePost,
  getStateFromGermanPostcode,
  parseGermanAddress,
  validateGermanAddress,
} from "@johnmorrisdotca/address-plus/de";

const address = parseGermanAddress("c/o Weber, Wohnung 12, 2. OG links, Straße des 17. Juni 5, 10623 Berlin");
formatDeutschePost(address).lines;
// ['c/o Weber', 'links', 'Wohnung 12', '2. OG', 'Straße des 17. Juni 5', '10623 Berlin']
getStateFromGermanPostcode("80331"); // 'BY': Bavaria
validateGermanAddress(parseGermanAddress("Hauptstraße 12, 00000 Berlin")).warnings[0].message;
// "Postcode 00000 is not in GeoNames' list for Germany"
```

It reads the lines of a German address: who it is care of (`c/o`, `z. Hd.`, `bei`), a part of the building (`Hinterhaus`,
`Haus B`, a firm's name), a flat (`Wohnung 12`, `Whg. 3b`), a floor (`2. OG`, `EG`, `3. Etage`, with its side), the street
and its house number after it (`Hauptstraße 12a`, `Berliner Str. 7-9`, `Am Markt 5`, `Platz der Republik 1`; the whole name
as written in `street`, since a German street's type is part of its name), a Postfach (`Postfach 12 34 56`) or a Packstation,
and the line of the postcode and the place (`D-10115 Berlin`, `Halle (Saale)`, `Leipzig OT Gohlis`). The postcode names the
Land in `state`. The validator checks the postcode against the 10,813 in GeoNames' list for Germany (Creative Commons
Attribution 4.0), which is not Deutsche Post's directory and not current to the day, so a postcode it does not list is
a warning. The formatter writes Deutsche Post's lines with no punctuation at the end of one, and a Postfach's number in pairs.
The sixteen Länder are kuni's, with their Japanese names. No place name or street name of Germany is in the package.

The corpora (`test-data/corpus/au/`, 266 cases, `test-data/corpus/de/`, 151, `test-data/corpus/fr/`, 196, and
`test-data/corpus/gb/`, 190, with libpostal's British, French and German fixtures written again as original addresses) are described in
[docs/TEST_COVERAGE.md](docs/TEST_COVERAGE.md).

#### The Netherlands, Spain, Italy, New Zealand, India, South Korea and Brazil

`/nl`, `/es`, `/it`, `/nz`, `/in`, `/kr` and `/br` are modules in the same way, each with its own postcode table (Brazil's is state ranges), parser, validator, formatter and comparer. Korean addresses are read in Hangul and in Latin letters:

```js
import { parseLocation, validateAddress } from "@johnmorrisdotca/address-plus";
import { netherlands } from "@johnmorrisdotca/address-plus/nl";
import { spain } from "@johnmorrisdotca/address-plus/es";
import { italy } from "@johnmorrisdotca/address-plus/it";
import { newZealand } from "@johnmorrisdotca/address-plus/nz";

const countries = [netherlands, spain, italy, newZealand];

parseLocation("Keizersgracht 123A, 1015 CJ Amsterdam", { countries });
// { number: '123', numberExtension: 'A', street: 'Keizersgracht', city: 'Amsterdam',
//   zip: '1015 CJ', zipValid: true, country: 'NL' }
parseLocation("Calle de Alcalá, 42, 3º B, 28014 Madrid", { countries }).state; // 'M'
validateAddress("Via Roma 12, 20121 Milano RM", { countries }).warnings[0].message;
// 'Postcode 20121 is in MI, not RM'
```

The Netherlands' four-digit postcode areas come from CBS. Spain, Italy, New Zealand, India and South Korea use GeoNames (both CC BY 4.0, credited in [NOTICE.md](NOTICE.md)), since none of their postal services publishes a list as open data. A postcode missing from these lists gives a warning by default. [Country design and data sources](docs/COUNTRIES.md) covers detection, parsed fields and the limits of each table.

### Batch Processing

Parse a whole list in one call: `parseLocations`, `parseAddresses`, `parseInformalAddresses` and `parseIntersections` return an array, and the `...Batch` forms (`parseLocationsBatch` and the rest) also return the errors, by input index, and the statistics, with `stopOnError` and the parsing options. The functions, options and result types are in [Batch processing](docs/BATCH_PROCESSING.md), and the [guide to lists and saving results](docs/guides/batch-and-downloads.md) shows how to keep failed rows.

## Theming

The optional field follows `theme="auto"`, `light` or `dark`, and supports native size, width, label and language settings. Core parser results are plain data and have no presentation theme. The [field guide](docs/guides/form-field-and-embeds.md) and [native embed reference](docs/embeds.md) describe attributes and host options.

## Limits

Parsing and known postal-data checks do not establish deliverability or occupancy. A region warning is distinct from a fatal parse error. Country tables retain their documented upstream coverage; the parser does not make external lookups. Batch performance statistics include runtime timing rather than a promise of constant latency.

### Quality Assurance

- **Comprehensive test suite**: Vitest runs every parsing scenario from JSON test data, for the US, Canada and each other country
- **Multi-format support**: Tests cover the bundled Japanese prefectures and municipalities and 1,000 generated Japanese records from REST in Pieces
- **Address corpora**: 3,689 cases across fourteen countries, with sources and known gaps documented in [the coverage report](docs/TEST_COVERAGE.md)
- **Documented examples that run**: every export's TSDoc example is run against the built package by `pnpm docs:check`, with expected answers and declaration comments held by `pnpm docs:legacy-check`
- **Type tests**: `tsd` checks the published type definitions
- **Package check**: `pnpm test:package` packs the built package, installs it in a clean project, and proves that `require`, `import` and the types work for each entry point

### Performance

- **One small dependency**: `fast-levenshtein`, for fuzzy state and province names; hikidashi is bundled in
- **Size**: the root is 101.8 kB minified and gzipped, `/jp` 57.5 kB, `/au` 7.2 kB, `/gb` 8.7 kB, `/de` 12.2 kB and `/fr` 9.3 kB; the optional field entries are 130.1 kB each. [The measured sizes](docs/bundle-size.json) are refreshed with `pnpm size --write`
- **Fast**: a US or Canadian address parses in about 10 microseconds. `pnpm bench` measures speed, load time and size; [the performance guide](docs/guides/performance.md) has the numbers

## Accessibility

The native field uses a labelled text input and participates in form validity, reset and disabled state. The demo's controls have visible labels, keyboard interaction and live answers. Core data/functions have no UI; a custom host must provide its own labels, focus and error announcements. The [field guide](docs/guides/form-field-and-embeds.md) explains fallback behavior.

## Browser support

The build targets ES2022, so it runs in any current browser with ES2022 support (Chrome 94, Firefox 93,
Safari 15, Edge 94 or newer) and in Node.js 24 or newer.

## Languages

The demo and docs have English and Japanese interfaces. The native field's labels and status also support French and German. Canadian parsing includes English and French abbreviations, and Japanese inputs can use Japanese script, romaji and full-width digits. Country modules keep native postal names.

## Roadmap

Keep the existing country entries isolated and maintain the documented parser, validator and formatter contracts. New country data or changed normalization rules need their own fixtures and release review.

## Architecture

The [architecture guide](docs/guides/architecture.md) explains the root parser, optional country modules, generated tables, form field and checks. See also [country extension](docs/COUNTRIES.md) and [test coverage](docs/TEST_COVERAGE.md).

## The name

address-plus extends the parse-address style with typed results, validation, formatting, comparison and country modules. アドレスプラス is the Japanese reading used by the shared family pages.

## Where it comes from, and where it is used

- [REST in Pieces](https://github.com/spxis/rest-in-pieces) - A fake-data REST service that uses address-plus to write invented addresses in seven countries, each in its post's own format with a postcode that exists in the right region, and to validate and format addresses sent to it
- [parse-address](https://github.com/scaleway/parse-address) - Original inspiration and API compatibility target

### The family

<!-- family:start (made by kazoku-family-readme from @johnmorrisdotca/kazoku-ui/family-template; change that, not this) -->
address-plus is one of forty-three packages, each made for the same site, each at
[github.com/johnmorrisdotca](https://github.com/johnmorrisdotca) or [github.com/spxis](https://github.com/spxis). The code of every one is MIT.

**Games — board**

- [Domino](https://github.com/johnmorrisdotca/domino) (ドミノ): dominoes and Mexican Train. [Demo](https://johnmorrisdotca.github.io/domino/).
- [Gunjin](https://github.com/johnmorrisdotca/gunjin) (軍人): five hidden-rank strategy games with pass-the-device play. [Demo](https://johnmorrisdotca.github.io/gunjin/).
- [Narabe](https://github.com/johnmorrisdotca/narabe) (並べ): one rules engine for abstract board games, from gomoku and Reversi to Go and checkers. [Demo](https://johnmorrisdotca.github.io/narabe/).
- [Sugoroku](https://github.com/johnmorrisdotca/sugoroku) (双六): backgammon and its variants, with the doubling cube and match play. [Demo](https://johnmorrisdotca.github.io/sugoroku/).
- [Tenka](https://github.com/johnmorrisdotca/tenka) (天下): world conquest for two to six, on a map of the real world. [Demo](https://johnmorrisdotca.github.io/tenka/).

**Games — cards & tiles**

- [Fuda Cards](https://github.com/johnmorrisdotca/fuda-cards) (札): collectible card frames with a true thickness, foil, stacks, wear and a binder, as two web components. [Demo](https://johnmorrisdotca.github.io/fuda-cards/).
- [Hitotsu](https://github.com/johnmorrisdotca/hitotsu) (一つ): a colour-card shedding game for two to eight, with the house rules people play. [Demo](https://johnmorrisdotca.github.io/hitotsu/).
- [Jarajara](https://github.com/johnmorrisdotca/jarajara) (ジャラジャラ): mahjong tiles drawn as SVG, stacked layouts, and the matching solitaire Awase. [Demo](https://johnmorrisdotca.github.io/jarajara/).
- [Kumimoji](https://github.com/johnmorrisdotca/kumimoji) (組み文字): a crossword tile race, in English and Japanese kana. [Demo](https://johnmorrisdotca.github.io/kumimoji/).
- [Toranpu](https://github.com/johnmorrisdotca/toranpu) (トランプ): a deck of playing cards, card games with computer players, and solitaires. [Demo](https://johnmorrisdotca.github.io/toranpu/).

**Games — puzzles**

- [Houseki](https://github.com/johnmorrisdotca/houseki) (宝石): gem and stone matching puzzles: falling triplets, stone collapse, colour chains and gem swap. [Demo](https://johnmorrisdotca.github.io/houseki/).
- [Jirai](https://github.com/johnmorrisdotca/jirai) (地雷): minesweeper on shaped grids with verified no-guess boards. [Demo](https://johnmorrisdotca.github.io/jirai/).
- [Karakuri](https://github.com/johnmorrisdotca/karakuri) (からくり): eight hyper-casual puzzle games, some of them physics: draw a shield, pull pins, cut ropes, slide blocks, pour tubes. [Demo](https://johnmorrisdotca.github.io/karakuri/).
- [Kazu](https://github.com/johnmorrisdotca/kazu) (数): grid number puzzles: Sudoku and its variants, Futoshiki and Skyscrapers. [Demo](https://johnmorrisdotca.github.io/kazu/).
- [Kyuubu](https://github.com/johnmorrisdotca/kyuubu) (キューブ): a turning cube for the browser, 2×2 to 7×7, with record solves to replay. [Demo](https://johnmorrisdotca.github.io/kyuubu/).
- [Meikyuu](https://github.com/johnmorrisdotca/meikyuu) (迷宮): mazes on squares, hexagons, triangles and circles, made from a seed and drawn through with a finger or the mouse. [Demo](https://johnmorrisdotca.github.io/meikyuu/).
- [Suido](https://github.com/johnmorrisdotca/suido) (水道): a pipe puzzle: turn the pieces until the water reaches every drain. [Demo](https://johnmorrisdotca.github.io/suido/).
- [Tobiishi](https://github.com/johnmorrisdotca/tobiishi) (飛び石): peg solitaire with nine boards and seeded solvable challenges. [Demo](https://johnmorrisdotca.github.io/tobiishi/).
- [Tsunagi](https://github.com/johnmorrisdotca/tsunagi) (繋ぎ): a line-joining logic puzzle whose every level has exactly one answer. [Demo](https://johnmorrisdotca.github.io/tsunagi/).

**Games — dice & random**

- [Korokoro](https://github.com/johnmorrisdotca/korokoro) (コロコロ): dice, with notation, exact odds, real sounds and the dice of many games. [Demo](https://johnmorrisdotca.github.io/korokoro/).
- [Tane](https://github.com/johnmorrisdotca/tane) (種): seeded random numbers and daily seeds, the same in every browser and on every server. [Demo](https://johnmorrisdotca.github.io/tane/).

**Language**

- [Bushu](https://github.com/johnmorrisdotca/bushu) (部首): find a kanji by the parts it is made of. [Demo](https://johnmorrisdotca.github.io/bushu/).
- [Hikidashi](https://github.com/johnmorrisdotca/hikidashi) (引き出し): a drawer of small Japanese text tools: era dates, kanji numerals, readings and sentence difficulty. [Demo](https://johnmorrisdotca.github.io/hikidashi/).
- [Jisho](https://github.com/johnmorrisdotca/jisho) (辞書): words of Japanese looked up by reading or written form, and the grades, JLPT levels, readings and look-alike pairs of 2,999 kanji. [Demo](https://johnmorrisdotca.github.io/jisho/).
- [Kotoba](https://github.com/johnmorrisdotca/kotoba) (言葉): word lists and word-game rules in English, French, German and Japanese. [Demo](https://johnmorrisdotca.github.io/kotoba/).
- [Nanori](https://github.com/johnmorrisdotca/nanori) (名乗り): Japanese names for test data, weighted by real frequency. [Demo](https://johnmorrisdotca.github.io/nanori/).

**Space Program X**

- [Chikyu Earth](https://github.com/johnmorrisdotca/chikyu-earth) (地球): a line-drawn globe that turns at the Earth's own rate, with an optional realistic Earth from space and markers for any place. [Demo](https://johnmorrisdotca.github.io/chikyu-earth/).
- [Hoshi Stars](https://github.com/johnmorrisdotca/hoshi-stars) (星): the stars you can see without a telescope, with names, colours and distances, the constellations with their lines and boundaries, and the Messier objects, drawn on any of seven sky maps. [Demo](https://johnmorrisdotca.github.io/hoshi-stars/).
- [Uchusen Rockets](https://github.com/johnmorrisdotca/uchusen-rockets) (宇宙船): rockets drawn from sourced sizes, as line drawings and 3D views you can take apart and turn, with a check that a rocket really goes together. [Demo](https://johnmorrisdotca.github.io/uchusen-rockets/).
- [Wakusei Planets](https://github.com/johnmorrisdotca/wakusei-planets) (惑星): the Sun, the planets and their moons, as line drawings, shaded drawings and painted surface maps, with their real sizes, tilt and rotation. [Demo](https://johnmorrisdotca.github.io/wakusei-planets/).

**Geography & data**

- [address-plus](https://github.com/johnmorrisdotca/address-plus) (アドレスプラス): parse and format addresses in the United States, Canada, Japan, Australia, France, Germany and the United Kingdom. [Demo](https://johnmorrisdotca.github.io/address-plus/).
- [Chizu](https://github.com/johnmorrisdotca/chizu) (地図): maps of the world and of countries' regions, in English and Japanese, with a quiz and callouts. [Demo](https://johnmorrisdotca.github.io/chizu/).
- [Hako Devices](https://github.com/johnmorrisdotca/hako-devices) (箱): line drawings and 3D views of computers, phones, consoles and NAS boxes, from published sizes. [Demo](https://johnmorrisdotca.github.io/hako-devices/).
- [Hata](https://github.com/johnmorrisdotca/hata) (旗): country and regional flags as SVG, at their true proportions and keyed by ISO code. [Demo](https://johnmorrisdotca.github.io/hata/).
- [Koyomi Calendars](https://github.com/johnmorrisdotca/koyomi-calendars) (暦): calendar-page icons and whole months as SVG, in light and dark, with page-turning from one day to the next. [Demo](https://johnmorrisdotca.github.io/koyomi-calendars/).
- [Kuni](https://github.com/johnmorrisdotca/kuni) (国): countries and their regions, with ISO codes and names in English and Japanese. [Demo](https://johnmorrisdotca.github.io/kuni/).

**Sports**

- [Dougu Sports](https://github.com/johnmorrisdotca/dougu-sports) (道具): sports emblems as SVG: trophies, medals, crests, and the ball and gear of every sport, with optional 3D turning. [Demo](https://johnmorrisdotca.github.io/dougu-sports/).
- [Kyogijo Stadiums](https://github.com/johnmorrisdotca/kyogijo-stadiums) (競技場): sports fields, rinks, courts and ballparks drawn to scale as SVG, with each team and the score on them. [Demo](https://johnmorrisdotca.github.io/kyogijo-stadiums/).
- [Meigen Sports](https://github.com/johnmorrisdotca/meigen-sports) (名言): sports quotations and on-this-day history. [Demo](https://johnmorrisdotca.github.io/meigen-sports/).
- [Senshu Jerseys](https://github.com/johnmorrisdotca/senshu-jerseys) (選手): sports jerseys, sweaters, kits, caps, helmets and retired-number banners as SVG, front and back, with optional 2.5D turning. [Demo](https://johnmorrisdotca.github.io/senshu-jerseys/).
- [Taisen Brackets](https://github.com/johnmorrisdotca/taisen-brackets) (対戦): a sport-agnostic tournament bracket, drawn as SVG, from a list of ties. [Demo](https://johnmorrisdotca.github.io/taisen-brackets/).

**Emblems & heraldry**

- [Kamon Crests](https://github.com/johnmorrisdotca/kamon-crests) (家紋): Japanese family crests as SVG drawn from their construction, searchable by their parts, with a construction animation. [Demo](https://johnmorrisdotca.github.io/kamon-crests/).

**Developer tools**

- [REST in Pieces](https://github.com/spxis/rest-in-pieces) (レスト・イン・ピーシーズ): seeded test data and REST APIs for frontend development, with latency and error drills. [Demo](https://spxis.github.io/rest-in-pieces/).


**This package is address-plus.** The demos of all forty-three share one header and footer, so each links the rest.
<!-- family:end -->

## Development

The project needs Node.js 24 (see `.nvmrc`) and pnpm 10.

```sh
pnpm install
pnpm check     # lint, typecheck, size gate, test, build, docs, type tests, schema validation, package check, README examples
pnpm test      # the Vitest suite alone
pnpm lint:fix  # ESLint and Prettier, fixing what they can
```

The maintainer starts the Release workflow from `main` after CI passes on the release commit. The workflow checks the package, tags the version and publishes it. [AGENTS.md](AGENTS.md) describes the release procedure.

```sh
pnpm docs:site
pnpm docs:check
pnpm docs:legacy-check
pnpm docs:make
pnpm size --write
pnpm test:demo
```

The shared generator runs imported examples. The native legacy check still holds every expected-answer comment and published declaration to the built package. `docs:make` refreshes the original complete Markdown API. Generated table comments can be refreshed offline with each writer's `--docs-only` option; no source data or upstream metadata is changed by that path.

## Contributing

Contributions are welcome. Read the [project rules](AGENTS.md) for the work board and checks. Preserve country isolation and keep documentation and examples current with each change.

## Changes

The [changelog](CHANGELOG.md) records shipped behavior and the current Unreleased documentation work. Versioning and publication follow the existing release procedure.

## Licence

MIT License - see [LICENSE](LICENSE) file for details.
