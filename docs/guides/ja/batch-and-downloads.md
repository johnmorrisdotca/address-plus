---
title: 一覧を解析して保存する
section: how-to
order: 8
description: 結果の順番、失敗した行、端末で作る保存の書式を保ちます。
---

## 一覧の失敗を保つ

```ts
import { parseLocationsBatch,parseLocations } from "@johnmorrisdotca/address-plus";
const inputs=["123 Main St, New York, NY 10001", ""];
const batch=parseLocationsBatch(inputs);
console.log(batch.results.length,batch.results[1],batch.errors[0].index,batch.stats.total);
console.log(parseLocations(inputs).length);
```

一覧の結果は入力の順番と、解析できない場合のnullを保ち、番号付きのエラーと実行の統計を返します。`stopOnError`は処理する範囲を変えるため、成功した行だけを元の一覧と同じ番号にせず、番号を保ちます。時間は今回の測定で、実行ごとに変わります。

## デモの保存を使う

一括処理のパネルには、対応する14か国の住所が混ざった一覧を入力でき、CSV、JSON、テキスト、Markdown、SQLを端末に保存できます。SQLは値がない項目をNULLにし、数字のような郵便番号も文字列に保ちます。Markdownは縦線とバックスラッシュをエスケープし、改行を保ちます。共通の書き出しとブラウザーのテストで、SQLiteの実行と往復の確認を保ちます。PostgreSQLとMySQLの書式の説明は元の[保存の説明](../../list-downloads.md)にあり、MySQLは指定のSQLモードが必要です。

デモは入力をブラウザー内で処理します。変更したパネルの入力と、1,500文字までの一括入力はページのURLにも保持されます。「リンクをコピー」には選んだパネルの入力が含まれるので、入力内容も共有する場合に使ってください。ビルダーと埋め込みの設定URLには住所が含まれません。[入力欄のガイド](form-field-and-embeds.md)を参照してください。
