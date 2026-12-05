---
title: Look up postal regions
section: how-to
order: 4
description: Distinguish syntax, known data and region membership.
---

## Read known regions

```ts
import { getStateFromZip,getProvinceFromPostalCode } from "@johnmorrisdotca/address-plus";
import { getPrefectureFromJapanesePostalCode } from "@johnmorrisdotca/address-plus/jp";
import { getStatesForAustralianPostcode } from "@johnmorrisdotca/address-plus/au";
console.log(getStateFromZip("98101"),getProvinceFromPostalCode("M5H 2N2"),getPrefectureFromJapanesePostalCode("530-0001"));
console.log(getStatesForAustralianPostcode("2618"));
```

A code may be syntactically valid, present in stored data, associated with more than one region, or unknown to the table. Use plural lookups where the native data represents cross-border delivery. Do not replace an ambiguous or absent result with a guessed region. Postal-prefix tables are a lookup aid rather than a list of every delivery point.

For a separate US ZIP or Canadian postal-code field, `validatePostalCode` checks the shape of the full input and returns its normalized form when valid. `zipValid` on a parsed address describes the code extracted from the address.

## Inspect a country postcode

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

Normalization and known-data checks remain country-specific. Preserve leading zeros in strings; a postal code is not a number. The original [postal reference](../../README.md#zip-code--postal-code-handling) includes format standards, validation fields and lookup tables. Public reference pages state each function’s exact null/undefined behavior.
