---
title: Parse lists and save results
section: how-to
order: 8
description: Keep result order, failed rows and local export formats.
---

## Keep failures in a batch

```ts
import { parseLocationsBatch,parseLocations } from "@johnmorrisdotca/address-plus";
const inputs=["123 Main St, New York, NY 10001", ""];
const batch=parseLocationsBatch(inputs);
console.log(batch.results.length,batch.results[1],batch.errors[0].index,batch.stats.total);
console.log(parseLocations(inputs).length);
```

Batch calls run synchronously. Results keep input order and use `null` for a failed parse. When `stopOnError` is enabled, the results end at the first failed row, while `stats.total` still counts all supplied inputs. Use the original index when matching errors or filtered results to the input. Timing values vary between runs.

## Use the demo’s downloads

The bulk panel accepts a mixed list from all fourteen supported countries and saves CSV, JSON, text, Markdown and SQL locally. SQL keeps absent values as NULL and numeric-looking postal strings as text; Markdown escapes pipes/backslashes and preserves line breaks. The shared writers and native browser tests retain SQLite execution and round-trip checks. PostgreSQL/MySQL syntax notes remain in the [download reference](../list-downloads.md); MySQL needs the stated SQL mode.

The demo processes input in the browser. It also keeps edited panel inputs and bulk lists up to 1,500 characters in the page URL. Copy link includes the chosen panel's input, so share the link only when you intend to share its text. Builder and embed setup URLs omit entered addresses. See [the field guide](form-field-and-embeds.md).
