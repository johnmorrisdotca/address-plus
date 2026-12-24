---
title: 住所を比較して整える
section: how-to
order: 7
description: 正規化した類似度と、配達先の同一性を区別します。
---

## 比較の詳細を調べる

```ts
import { parseLocation,compareAddresses,isSameAddress,cleanAddressDetailed } from "@johnmorrisdotca/address-plus";
const first=parseLocation("123 Main Street, New York, NY 10001");
const second=parseLocation("123 Main St, New York, NY 10001");
if(!first||!second) throw new Error("This example did not parse.");
console.log(isSameAddress(first,second),compareAddresses(first,second).similarity.differences);
console.log(cleanAddressDetailed("742 evergreen terrace,springfield , il 62704").cleanedAddress);
```

## 「同じ住所」の意味

`isSameAddress`は、見た目が似ているかではなく、同じ場所かどうかを答えます。

```ts
import { parseLocation,isSameAddress } from "@johnmorrisdotca/address-plus";
const home=parseLocation("123 Main Street Apt 4, Springfield, IL 62704");
const written=parseLocation("123 Main St #4, Springfield, IL 62704");
const neighbour=parseLocation("123 Main St Apt 5, Springfield, IL 62704");
if(!home||!written||!neighbour) throw new Error("This example did not parse.");
console.log(isSameAddress(home,written)); // true: 同じ部屋を2通りに書いたもの
console.log(isSameAddress(home,neighbour)); // false: 別の部屋
```

- 番地、方角、部屋番号、階、区画、私書箱、サイト番号（`SITE`）、地方の配達ルートが違えば、ほかが同じでも別の場所です。番地に付く文字や分数も番地の一部です。
- 番地、部屋番号、階、区画、私書箱、サイト番号、配達ルートが片方の住所にしかないときは、同じ住所とはしません。
- 通りや市の名前は、打ち間違いを許します。5文字以上の名前は1か所、9文字以上は2か所までです。それより短い名前、数字の付く通り、日本語や韓国語の名前は、完全に一致する必要があります。そのため`Main`と`Maine`は別の通りです。
- 通りの種類（`St`、`Ave`）、市、州が違えば別の場所です。
- 郵便番号や ZIP+4 が違えば別の場所です。片方の住所にしかない郵便番号、通りの種類、方角は`differences`に出ますが、それだけでは別の場所とはしません。
- `c/o` の名前が違っても別の場所とはしませんが、名前の中の数字が違えば別の場所です。`c/o` や `Attn` の行をうまく分けられない場合（`Attn: Mail Room 5th Floor 200 W Madison St`）は、数字が `street` に残ります。そのような `street` は、完全に一致しなければ同じとはしません。打ち間違いも許しません。

違う場所でも類似度が高くなることがあるので、判断には`isSame`を使います。比較の設定は、正規化、句読点、曖昧な一致を決めます。記録をまとめるときは違いを読み、類似度を登録された同一の配達先の証明にしません。通りの名前だけでなく、部屋や郵便の地域を保ちます。国ごとの項目には、その国の比較を使います。

## 元の文章を保つ

整える処理は、正規化した表記と標準の詳細を返します。確認や修正が必要な作業では、入力した文章を保ちます。解析に失敗したら、私的な住所を推測した結果で上書きしません。元の[移行の説明](../../MIGRATING_FROM_PARSE_ADDRESS.md)でparse-addressとの互換性を読めます。
