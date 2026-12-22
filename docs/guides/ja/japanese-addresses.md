---
title: 日本の住所
section: how-to
order: 22
description: 解析が読む形、項目、書式、検証、検索、データです。
---

## 日本の住所を読む

`parseLocation` は、よく使われる2つの書き方のどちらの日本の住所も読み、同じ項目を返します。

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

日本語表記の住所、末尾が Japan の住所、都道府県名と一緒に日本の郵便番号（`NNN-NNNN`）、ローマ字の区分（`-ku`、`-shi`、`-ken`）、英語の言葉を付けた市区町村（`Chiyoda City`）がある住所は、日本の住所として読みます。日本の地名が出てくるだけのアメリカやカナダの住所（`100 Tokyo Ave, Brooklyn, NY 11201` など）は、アメリカやカナダの住所として読みます。`{ country: "JP" }` を指定すると判定をしません。

解析は、人が実際に入力する形を読みます。

- 全角の数字と英字（`１－２－３`、`５Ｆ`）、半角カタカナ、いろいろなダッシュ（ハイフン、ダッシュ、マイナス記号、`ー` と `ｰ`、罫線の `─` と `━`）。ハーバー のような名前の中の `ー` はそのままです。
- 番号の部分：`1丁目2番3号`、`1-2-3`、`1の2の3`、`一丁目二番三号`、`一-二-三`、`2番地3`、堺市の `3丁1番9号`、単独の `488`。4つ目の番号や、もう1つのダッシュのあとの番号は部屋番号です（`2-3-10-107`、`6番23-2`）。文字付きの号（`14-イ22`）も読みます。名前の一部の漢数字（三番町、麻布十番、北一条西、二階堂）と、数字を含む町名（和歌山市7番町）はそのままにします。
- 京都の通り名（`寺町通御池上る上本能寺前町488`）。町名と分けて `streetDirections` に入ります。
- 北海道の碁盤目の町（`北1条西2丁目`、`6条通9丁目`）。`条` は町名に含めます。
- 〒の有無、ハイフンの有無、先頭か末尾かを問わない郵便番号。
- どちらの端の 日本 や Japan。
- 省いた都道府県（千代田区丸の内1-2-3 は東京）や、区分を省いた書き方（東京千代田区、千葉市川市）。
- 区のない政令指定都市（大阪市、Sapporo）、都道府県だけを付けた区（大阪府北区）、郡のない町村（石狩郡当別町の 当別町）、それらの中の空白（京都市 下京区）。
- 市の代わりに入力した 巿、市区町村名の `ヶ` や旧字体（鎌ケ谷市、飛驒市）。
- マクロンの有無を問わないローマ字。`-to`、`-do`、`-fu`、`-ken`、`Prefecture`、`Pref.`、`City`、`Metropolis`、英語の順でも日本語の順でも、1行でも複数行でも読みます。
- 建物と、その階（`5階`、`5F`、`地下1階`）と部屋（`501号室`、建物名のあとの `501号`）。

## 項目

| 項目 | 例 | 意味 |
| --- | --- | --- |
| `postalCode` | `100-0005` | 郵便番号。いつも `NNN-NNNN` で書きます |
| `prefecture` | `東京都` | 都道府県の正式な名前 |
| `prefectureCode` | `13` | JIS X 0401 のコード。`01`（北海道）から `47`（沖縄） |
| `prefectureRomaji` | `Tokyo` | 英語の住所で使う名前 |
| `municipality` | `千代田区` | 市区町村。町村には郡が付きます（石狩郡当別町） |
| `municipalityCode` | `13101` | JIS X 0402 のコード |
| `municipalityRomaji` | `Chiyoda-ku` | 市や区を付けたローマ字：`Sapporo-shi Chuo-ku` |
| `streetDirections` | `寺町通御池上る` | 町名の前に書く京都の通り名 |
| `town` | `丸の内` | 町名や大字。丁目は含めず、書かれたとおり |
| `chome` | `1` | 丁目 |
| `ban` | `2` | 番か番地 |
| `go` | `3` | 号 |
| `block` | `1-2-3` | 番号をまとめた1つの文字列 |
| `building` | `サンプルビル` | 建物の名前 |
| `floor` | `5` | 階。地下は `B1` |
| `room` | `501` | 号室 |

町名のすぐあとの2つの番号は、番と号として読みます。`寿町2-31` は2番31号、`大字下里12-3` は12番地3です。丁目と番の可能性（`丸の内1-2` が1丁目2番）もありますが、まずありません。Geolonia のテストデータで町名のあとが番号2つで終わる 907 件のうち、899 件は番と号です。丁目のある町では、人は3つの番号を全部書くからです。`1丁目2-3` のように丁目と書いたものはそのまま丁目です。番号が3つなら丁目、番、号です。ただし町名に 大字 や 字 があるか、最初の番号が 100 以上なら、番、号、部屋です。`block` はどちらでも同じなので、部分を確実にしたいときは `block` を読んでください。

日本の住所データ（`test-data/corpus/japan/`、Geolonia のテストと独自の形の 1,118 件）は、[docs/TEST_COVERAGE.md](../../TEST_COVERAGE.md#the-japanese-corpus) で説明しています。まだ正しく読めない 12 件とその理由もあります。

共通の項目にも値が入るので、ライブラリのほかの部分はほかの住所と同じように扱えます。

| 共通の項目 | 日本の住所で入る値 |
| --- | --- |
| `country` | `JP` |
| `state` | 都道府県の JIS コード（`13`） |
| `city` | 市区町村（`千代田区`） |
| `street` | 町名（`丸の内`） |
| `number` | 番号（`1-2-3`） |
| `zip` | 郵便番号（`100-0005`） |
| `place` | 建物（`サンプルビル`） |

`{ useSnakeCase: true }` を指定すると、日本の項目も snake_case になります：`postal_code`、`prefecture_code`、`municipality_romaji`。

## 書式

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

`formatJapaneseEnglish` は、住所がどの表記でも、都道府県と市区町村を表のローマ字で書き、区は市より前に置きます（`Chuo-ku, Sapporo-shi`）。町名と建物は表にローマ字がないので、解析したとおりに書きます。日本語の住所なら日本語のままです（`サンプルビル 5F, 1-2-3 丸の内, Chiyoda-ku, Tokyo 100-0005, Japan`）。表にない市区町村は、書かれた名前のままです。

`formatJapanese` は、都道府県と市区町村を表の漢字で書きます。ローマ字から解析した町名や建物はローマ字のまま、空白で区切るので、文字が混ざって続きません（`東京都千代田区 Marunouchi 1-2-3`、次に `Sample Bldg 5階`）。`blockStyle: "markers"` では、住居表示の町の番号は `1丁目2番3号` や `4番2号`、番号が1つなら `488番地`、丁目のない地番で町名に 大字 や 字 があるか最初の番号が 100 以上のものは `12番地3` と書きます。そこで 号 を使うと誤りだからです。

## 検証

`validateAddress` は日本の住所を表と照らし合わせます。

| コード | 重さ | 条件 |
| --- | --- | --- |
| `POSTAL_REGION_MISMATCH` | 注意。`strictPostalValidation: true` ではエラー | 郵便番号が別の都道府県のもの |
| `UNRECOGNIZED_POSTAL_CODE` | 注意。`strictPostalValidation: true` ではエラー | 最初の3桁で始まる日本の郵便番号がない |
| `INVALID_POSTAL_FORMAT` | 注意。`strictPostalValidation: true` ではエラー | 郵便番号が `NNN-NNNN` の形でない |
| `MUNICIPALITY_PREFECTURE_MISMATCH` | 注意 | 市区町村が、書かれた都道府県と別の都道府県にある |
| `UNRECOGNIZED_MUNICIPALITY` | 注意 | 市区町村が表にない |
| `AMBIGUOUS_MUNICIPALITY` | 注意 | 同じ名前の市区町村が2つの都道府県にあり（府中市）、都道府県や郵便番号からも決められない |

```js
import { validateAddress } from "@johnmorrisdotca/address-plus";

validateAddress("〒530-0001 東京都千代田区丸の内1-2-3").warnings;
// [{ field: 'zip', code: 'POSTAL_REGION_MISMATCH', message: 'Postal code 530-0001 belongs to 大阪府, not 東京都', severity: 'warning' }]

validateAddress("東京都大阪市北区梅田1-1").warnings;
// [{ field: 'city', code: 'MUNICIPALITY_PREFECTURE_MISMATCH', message: '大阪市北区 is in 大阪府, not 東京都', ... }, ...]
```

書かれた都道府県と市区町村が合わないとき、解析は両方を書かれたまま残し、判断は検証に任せます。表は市町村の合併に遅れることがあるので、市区町村の指摘は厳しい設定でも注意のままです。

## 検索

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

表は `JP_PREFECTURES`、`JP_MUNICIPALITIES`、`JP_DESIGNATED_CITIES`（区のある20の市。解析は区がなくても受け付けます）、`JP_POSTAL_PREFIXES`、`JP_POSTAL_EXCEPTIONS`（上3桁が同じほかの番号と違う都道府県に属する 236 の番号）としてエクスポートしています。

## 種類で探す

`/jp` の `findJapanesePlaces` は、都道府県、政令指定都市、市区町村を、名前、読み、ローマ字、コード、種類で探します。種類の名前は英語、日本語、フランス語、ドイツ語で（`JP_TAGS`）、`japanesePlaceTags` は1件の種類を返します。種類は各記録のコードと名前から読み取ります。

```js
import { findJapanesePlaces } from "@johnmorrisdotca/address-plus/jp";

findJapanesePlaces("designated cities").length; // 20
findJapanesePlaces("特別区").length; // 23
findJapanesePlaces("villages", { prefecture: "13" }).length; // 7
```

## 日本だけ

`@johnmorrisdotca/address-plus/jp` は日本のモジュールだけです。解析、書式、`validateJapaneseAddress`、検索、表があり、アメリカとカナダの解析は含みません。

```js
import { formatJapaneseEnglish, parseJapaneseAddress } from "@johnmorrisdotca/address-plus/jp";

formatJapaneseEnglish(parseJapaneseAddress("2-1 Kasumigaseki 1-chome, Chiyoda-ku, Tokyo"));
// 1-2-1 Kasumigaseki, Chiyoda-ku, Tokyo, Japan
```

## データ

`src/constants/jp/` の表は生成したもので、`pnpm data:jp` で作り直します。

- 都道府県と市区町村（JIS コード、読み、ローマ字）：Geolonia 住所データ（MIT）、[github.com/geolonia/japanese-addresses](https://github.com/geolonia/japanese-addresses)
- 郵便番号の配達先の都道府県：日本郵便の郵便番号データ（KEN_ALL.CSV）を [jp-postal](https://www.npmjs.com/package/jp-postal)（MIT）経由で
- 漢数字の読み取り：[hikidashi](https://www.npmjs.com/package/@johnmorrisdotca/hikidashi)（MIT）をビルドに含めています

浜松市の2024年1月1日の区再編後の区名とコードに対応しています。中央区は`22138`、浜名区は`22139`、天竜区は`22140`です。廃止された6区の名称も、旧コードで読み取れます。[区再編](https://www.city.hamamatsu.shizuoka.jp/kikaku/kuseido/index.html)・[地方公共団体コード](https://www.city.hamamatsu.shizuoka.jp/ksh/imf/tkdk.html)
