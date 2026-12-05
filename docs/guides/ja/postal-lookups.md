---
title: 郵便番号の地域を調べる
section: how-to
order: 4
description: 形式、収録データ、地域との対応を区別します。
---

## 収録された地域を読む

```ts
import { getStateFromZip,getProvinceFromPostalCode } from "@johnmorrisdotca/address-plus";
import { getPrefectureFromJapanesePostalCode } from "@johnmorrisdotca/address-plus/jp";
import { getStatesForAustralianPostcode } from "@johnmorrisdotca/address-plus/au";
console.log(getStateFromZip("98101"),getProvinceFromPostalCode("M5H 2N2"),getPrefectureFromJapanesePostalCode("530-0001"));
console.log(getStatesForAustralianPostcode("2618"));
```

番号には、形式が有効、表に収録済み、複数の地域に対応、表では不明という違いがあります。境界を越える配達のデータには、複数の地域を返す検索を使います。曖昧な結果や値がない結果を、推測した地域で置き換えません。先頭の番号の表は検索の助けで、すべての配達先の一覧ではありません。

米国やカナダの郵便番号を別の入力欄で受け取る場合、`validatePostalCode`で入力全体の形式を検査できます。形式が正しければ、正規化した郵便番号も返ります。住所の解析結果にある`zipValid`は、住所から取り出した郵便番号に対する判定です。

## 国の郵便番号を調べる

```ts
import { parseUKPostcode } from "@johnmorrisdotca/address-plus/gb";
import { parseGermanPostcode } from "@johnmorrisdotca/address-plus/de";
import { parseFrenchPostcode } from "@johnmorrisdotca/address-plus/fr";
import { parseDutchPostcode } from "@johnmorrisdotca/address-plus/nl";
import { parseSpanishPostcode } from "@johnmorrisdotca/address-plus/es";
import { parseItalianPostcode } from "@johnmorrisdotca/address-plus/it";
import { parseNewZealandPostcode } from "@johnmorrisdotca/address-plus/nz";
import { parseIndianPostcode } from "@johnmorrisdotca/address-plus/in";
import { parseKoreanPostcode } from "@johnmorrisdotca/address-plus/kr";
import { getStateFromBrazilianPostcode } from "@johnmorrisdotca/address-plus/br";
console.log(parseUKPostcode("ec1a1bb"),parseGermanPostcode("10115"),parseFrenchPostcode("75002"));
console.log(parseDutchPostcode("1015cj"),parseSpanishPostcode("28014"),parseItalianPostcode("00186"),parseNewZealandPostcode("1010"));
console.log(parseIndianPostcode("560 038"),parseKoreanPostcode("04524"),getStateFromBrazilianPostcode("01310-200"));
```

正規化と収録データの確認は国ごとです。先頭の0を文字列として保ち、郵便番号を数値にしません。元の[郵便の説明](../../../README.md#zip-code--postal-code-handling)には形式、確認の項目、地域の検索があります。個別のAPIのページで、nullとundefinedの正確な意味を読めます。
