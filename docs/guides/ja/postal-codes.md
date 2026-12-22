---
title: 郵便番号と地域
section: how-to
order: 21
description: 郵便番号の読み取り、検証、地域の調べ方です。
---

## 郵便番号の読み取り

解析は住所から郵便番号を取り出し、検証の情報も返します。

## アメリカの ZIP コード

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

## カナダの郵便番号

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

## 検証の項目

解析は、次の検証の項目を返します。

| 項目 | 内容 | 例 |
| --- | --- | --- |
| `zip` | 解析で取り出した郵便番号 | `"12345"`, `"M5V 1A1"` |
| `plus4` | ZIP+4 の追加部分（アメリカのみ） | `"6789"` |
| `zipValid` | 郵便番号が標準の形かどうか | `true`, `false` |
| `country` | 形から判断した国 | `"US"`, `"CA"` |

## 形式の決まり

**使えるアメリカの ZIP の形：**

- 5桁：`12345`
- ZIP+4：`12345-6789` か `123456789`

**カナダの郵便番号の入力の形：**

- 標準：`A1A 1A1`（英字・数字・英字、空白、数字・英字・数字）
- 区切りなしかハイフン：`A1A1A1` や `A1A-1A1`（`A1A 1A1` にそろえます）

`zipValid` は、解析が取り出した番号についての値です。郵便番号を別の入力欄で受け取るときは、値全体を `validatePostalCode` に渡して形を確認してください。

## 番号がどの地域のものか

カナダの郵便番号の最初の文字と、アメリカの ZIP コードの最初の3桁は、属する州を表します。どちらの向きにも調べられます。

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

`validateAddress` はこれを使います。番号が別の地域のものである住所には `POSTAL_REGION_MISMATCH` の注意が出ます。`strictPostalValidation: true` ではエラーになります。

```js
import { validateAddress } from "@johnmorrisdotca/address-plus";

validateAddress("1 Main St, Beverly Hills, NY 90210").warnings;
// [{ field: 'zip', code: 'POSTAL_REGION_MISMATCH', message: 'ZIP code 90210 belongs to CA, not NY', severity: 'warning' }]
```
