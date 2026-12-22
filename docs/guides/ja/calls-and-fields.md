---
title: 呼び出しと住所の項目
section: explanation
order: 20
description: 主な2つの呼び出しと、返る項目です。
---

## `parseLocation(address: string, options?: ParseOptions): ParsedAddress | null`

住所の文字列を1件、項目に分けます。

**引数：**

- `address`（string）：解析する住所
- `options`（`ParseOptions`）：国の指定、項目名、解析の動きを指定します

**戻り値：**

- `ParsedAddress | null`：解析した住所。解析できないときは null

## `parseIntersection(intersection: string, options?: ParseOptions): ParsedIntersection | null`

交差点の文字列を項目に分けます。

**引数：**

- `intersection`（string）：解析する交差点
- `options`（`ParseOptions`）：郵便番号の厳しい扱いを含む解析のオプション

**戻り値：**

- `ParsedIntersection | null`：解析した交差点。解析できないときは null

## 住所の部品

解析の結果は、次の項目を持つことがあるオブジェクトです。

## 住所の項目

| 項目 | 内容 | 例 |
| --- | --- | --- |
| `number` | 番地や建物の番号 | `"123"`, `"123 1/2"`, `"N95W18855"` |
| `prefix` | 前に付く方角 | `"N"`, `"SE"`, `"NW"` |
| `street` | 通りの名前 | `"Main"`, `"Broadway"`, `"Martin Luther King Jr"` |
| `type` | 通りの種類（略語） | `"St"`, `"Ave"`, `"Blvd"`, `"Dr"` |
| `suffix` | 後ろに付く方角 | `"N"`, `"SW"`, `"E"` |
| `secUnitType` | 部屋などの種類 | `"Apt"`, `"Suite"`, `"Unit"`, `"#"` |
| `secUnitNum` | 部屋などの番号 | `"4B"`, `"100"`, `"C-22"` |
| `city` | 市の名前 | `"New York"`, `"Los Angeles"` |
| `state` | 州（略語） | `"NY"`, `"CA"`, `"QC"`, `"ON"` |
| `zip` | 郵便番号 | `"10001"`, `"90210"`, `"H3C 1G1"` |
| `plus4` | ZIP+4 の追加部分 | `"1234"` |
| `country` | 国コード | `"US"`, `"CA"` |
| `place` | 施設や目印の名前 | `"Empire State Building"`, `"Central Park"` |

## 交差点の項目

| 項目 | 内容 | 例 |
| --- | --- | --- |
| `street1` | 1つ目の通りの名前 | `"Main"` |
| `type1` | 1つ目の通りの種類 | `"St"` |
| `street2` | 2つ目の通りの名前 | `"Broadway"` |
| `type2` | 2つ目の通りの種類 | `"Ave"` |
| `city` | 市の名前 | `"New York"` |
| `state` | 州 | `"NY"` |
| `zip` | 郵便番号 | `"10001"` |

## 一覧の保存

デモは、一括で処理した住所の表を、CSV と JSON に加えて、Markdown の表や実行できる SQL でも保存します。MySQL の設定を含め、[形式とデータベースへの取り込み](../../list-downloads.md)をご覧ください。
