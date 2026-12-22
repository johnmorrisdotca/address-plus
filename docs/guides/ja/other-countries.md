---
title: ほかの国の住所
section: how-to
order: 23
description: 11か国のモジュールと例です。
---

## 国のモジュール

オーストラリア、フランス、ドイツ、イギリスはそれぞれ別のモジュールなので、読み込んだ人だけがサイズの負担をします。どれにも解析、検証、書式、比較の関数と、`parseLocation` と `validateAddress` に渡すモジュールのオブジェクトがあります。渡すと、アメリカ、カナダ、日本の住所と一緒にその国の住所も読みます。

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

指定がないとき、州とオーストラリアの郵便番号（か `Australia`。`WA` のあとは西オーストラリアの番号が必要なので、`Seattle, WA 9810` はアメリカのままです）で終わる住所はオーストラリアです。末尾の近くに Royal Mail の文法の郵便番号があるか、イギリスやその構成国で終わる住所はイギリスです。カナダの郵便番号は数字で終わるので、イギリスのものとは見なしません。フランスの住所は、末尾の国名、CEDEX、区（arrondissement）、または県と市町村を示す郵便番号の最後の行（`75008 Paris`）と、フランスの通りの種類（`rue`、`avenue`、`chemin`）、私書箱、lieu-dit の組み合わせで判断します。アメリカの ZIP コードは州のあとに来るので、`New York, NY 10036` はアメリカのままです。ドイツの住所は、末尾の Germany や Deutschland、または郵便番号と地名の最後の行と、ドイツ語の語尾で終わり番号が続く通り（`Hauptstraße 12`、`Am Markt 5`）、Postfach、Packstation で判断します。フランスの通りは番号で始まるので、両者がぶつかることはありません。`countries` がなければ何も変わりません。国がわかっているなら指定してください。指定がいちばん確実です。設計、判定の規則、国ごとの項目、データの出どころは [docs/COUNTRIES.md](../../COUNTRIES.md) にあります。

## オーストラリア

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

スラッシュの前の部屋番号（`3/12`）や種類を付けたもの（`Unit 3`、`U3`、`Shop 5`、`Suite 2.01`）、階（`Level 6`、`L6`、`Ground Floor`）、区画（`Lot 12`）、範囲（`12-14`）、建物名、郵便の受け取り先（`PO Box`、`GPO Box`、`Locked Bag`、`Private Bag`、`RMB`、`RSD`、`RMS`、`CMB`、`CMA`、`CPA`、`MS`、`Care PO`）を読みます。通りの種類は AS4590 の略語（`St`、`Pde`、`Cres`）で返します。検証は、州ごとの Australia Post の番号の範囲で確認し、州の境をまたぐ番号（オーストラリア統計局の Postal Areas、CC BY 4.0）はどちらの州でも通します。書式は Australia Post の形で、最後の2行を大文字にし、部屋と階を番地の前に書きます。

## イギリス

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

Royal Mail の Postcode Address File の部分を読みます。フラット（`Flat 2`、グラスゴーの `Flat 2/1`）や建物内の名前の付いた部分（`Basement Flat`）、階、建物名、番号、補助の通り名（dependent thoroughfare）、通り（種類は `St` ではなく `Street` と全部書きます）、補助の地区名（dependent locality）、郵便上の町（post town）、州、どこに書かれていても郵便番号を読み、`BFPO 105` と `GIR 0AA` も読みます。検証は郵便番号の文法（位置ごとに使える文字）と地域を確認し、グレートブリテンでは地区も Ordnance Survey の Code-Point Open（OGL v3。Royal Mail のデータ © Royal Mail copyright and database right 2026 を含みます）で確認します。北アイルランドの地区は公開データにないので、BT の番号は地域までの確認です。

## フランス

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

La Poste の形の行を読みます。気付（`Chez`）、部屋やドア（`Appartement 12`、`Apt 12`、`Porte 3`、`Bureau 21`）、階（`3e étage`、`Rez-de-chaussée`）、階段、入口、建物、レジデンスや区域（`Résidence Les Lilas`、`Bât. A`、`Zone industrielle Nord`）、追加の付いた番号（`12 bis`、`12 B`、`12-14`）、通りの種類（フランス語では先に来ます：`rue`、`av.`、`bd`、`chemin`、`impasse`、`rond-point` とほか30以上。`type` には全部の形が入ります）と名前、lieu-dit、私書箱（`BP 12`、`CS 30001`、`TSA 90001`）、郵便番号・市町村・CEDEX や区の行（`75008 PARIS CEDEX 08`、`Lyon 3e`）、`F-75008` も読みます。海外県（971 から 976）はフランスとして、3桁のコードを `state` に入れます。モナコと海外の自治体（サンピエール・ミクロン、サン・バルテルミー、サン・マルタン、ウォリス・フツナ、フランス領ポリネシア、ニューカレドニア）も La Poste の範囲で、それぞれの国コードで読みます。検証は La Poste の公式の一覧（Licence Ouverte 2.0）の 6,328 の番号で確認し、その一覧が県を示します。CEDEX の住所は番号が一覧にないので、この確認をしません。書式は La Poste の行を、アクセント記号と句読点なしの大文字で書きます（`keepAccents: true` でアクセントを残せます）。101 の県と地域圏は INSEE のものです（Licence Ouverte 2.0）。フランスの市町村名や通りの名前はパッケージに含まないので、郵便番号の横の市町村は照合せず、通りの種類のあとはすべて通り名です。

## ドイツ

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

ドイツの住所の行を読みます。気付（`c/o`、`z. Hd.`、`bei`）、建物の部分（`Hinterhaus`、`Haus B`、会社名）、部屋（`Wohnung 12`、`Whg. 3b`）、階（`2. OG`、`EG`、`3. Etage`、左右も）、通りとそのあとの番地（`Hauptstraße 12a`、`Berliner Str. 7-9`、`Am Markt 5`、`Platz der Republik 1`。ドイツの通りの種類は名前の一部なので、書かれた名前全体が `street` に入ります）、Postfach（`Postfach 12 34 56`）や Packstation、郵便番号と地名の行（`D-10115 Berlin`、`Halle (Saale)`、`Leipzig OT Gohlis`）です。郵便番号から州が `state` に入ります。検証は GeoNames のドイツの一覧の 10,813 の番号（Creative Commons 表示 4.0）で確認します。これは Deutsche Post の台帳ではなく、当日までの最新でもないので、一覧にない番号は注意です。書式は Deutsche Post の行を行末の句読点なしで書き、Postfach の番号は2桁ずつ区切ります。16 の州は kuni のもので、日本語名もあります。ドイツの地名や通り名はパッケージに含みません。

住所データ（`test-data/corpus/au/` 266 件、`test-data/corpus/de/` 151 件、`test-data/corpus/fr/` 196 件、`test-data/corpus/gb/` 190 件。libpostal のイギリス、フランス、ドイツのテストデータは独自の住所として書き直しています）は [docs/TEST_COVERAGE.md](../../TEST_COVERAGE.md) で説明しています。

## オランダ、スペイン、イタリア、ニュージーランド、インド、韓国、ブラジル

`/nl`、`/es`、`/it`、`/nz`、`/in`、`/kr`、`/br` も同じ形のモジュールで、それぞれに郵便番号の表（ブラジルは州の範囲）、解析、検証、書式、比較があります。韓国の住所はハングルとローマ字で読みます。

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

オランダの4桁の郵便番号の地域は CBS のものです。スペイン、イタリア、ニュージーランド、インド、韓国は、郵便事業者が一覧をオープンデータで公開していないので、GeoNames（CC BY 4.0。[NOTICE.md](../../../NOTICE.md) に表示）を使います。一覧にない番号は、標準では注意になります。判定、解析する項目、各表の限界は、[国の設計とデータの出どころ](../../COUNTRIES.md)にあります。
