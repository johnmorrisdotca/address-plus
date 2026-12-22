---
title: Japanese addresses
section: how-to
order: 22
description: What the parser reads, the fields, formatting, checks, lookups and data.
---

## Reading a Japanese address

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

## Fields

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

The Japanese corpus (`test-data/corpus/japan/`, 1,118 cases from Geolonia's tests and original shapes) is described in [docs/TEST_COVERAGE.md](../TEST_COVERAGE.md#the-japanese-corpus), with the 12 cases still wrong and why.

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

## Formatting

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

## Validation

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

## Lookups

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

## Places by kind

`findJapanesePlaces`, from `/jp`, browses the prefectures, designated cities and municipalities by name, reading, romaji, code or kind. Kinds are named in English, Japanese, French and German (`JP_TAGS`), and `japanesePlaceTags` gives the kinds of one record. They are read from each record's code and name.

```js
import { findJapanesePlaces } from "@johnmorrisdotca/address-plus/jp";

findJapanesePlaces("designated cities").length; // 20
findJapanesePlaces("特別区").length; // 23
findJapanesePlaces("villages", { prefecture: "13" }).length; // 7
```

## Japan Only

`@johnmorrisdotca/address-plus/jp` is the Japanese module on its own: the parser, the formatters, `validateJapaneseAddress`, the lookups and the tables, without the US and Canadian parser.

```js
import { formatJapaneseEnglish, parseJapaneseAddress } from "@johnmorrisdotca/address-plus/jp";

formatJapaneseEnglish(parseJapaneseAddress("2-1 Kasumigaseki 1-chome, Chiyoda-ku, Tokyo"));
// 1-2-1 Kasumigaseki, Chiyoda-ku, Tokyo, Japan
```

## Data

The tables in `src/constants/jp/` are generated, and `pnpm data:jp` regenerates them:

- prefectures and municipalities, with their JIS codes, readings and romaji, from Geolonia 住所データ (MIT), [github.com/geolonia/japanese-addresses](https://github.com/geolonia/japanese-addresses);
- the prefecture each postal code delivers to, from Japan Post's postal code file (KEN_ALL.CSV) through [jp-postal](https://www.npmjs.com/package/jp-postal) (MIT);
- kanji numerals are read with [hikidashi](https://www.npmjs.com/package/@johnmorrisdotca/hikidashi) (MIT), bundled into the build.

Hamamatsu City supplies the current ward names and codes from its 1 January 2024 reorganisation. Chuo Ward (中央区) is `22138`, Hamana Ward (浜名区) is `22139`, and Tenryu Ward (天竜区) is `22140`. The six retired ward names still parse with their historical codes. [Ward reorganisation](https://www.city.hamamatsu.shizuoka.jp/kikaku/kuseido/index.html) · [Municipality codes](https://www.city.hamamatsu.shizuoka.jp/ksh/imf/tkdk.html)
