---
title: Compare and clean addresses
section: how-to
order: 7
description: Separate normalized similarity from delivery identity.
---

## Inspect comparison details

```ts
import { parseLocation,compareAddresses,isSameAddress,cleanAddressDetailed } from "@johnmorrisdotca/address-plus";
const first=parseLocation("123 Main Street, New York, NY 10001");
const second=parseLocation("123 Main St, New York, NY 10001");
if(!first||!second) throw new Error("This example did not parse.");
console.log(isSameAddress(first,second),compareAddresses(first,second).similarity.differences);
console.log(cleanAddressDetailed("742 evergreen terrace,springfield , il 62704").cleanedAddress);
```

## What "the same" means

`isSameAddress` answers whether two addresses are one place, not whether they look alike.

```ts
import { parseLocation,isSameAddress } from "@johnmorrisdotca/address-plus";
const home=parseLocation("123 Main Street Apt 4, Springfield, IL 62704");
const written=parseLocation("123 Main St #4, Springfield, IL 62704");
const neighbour=parseLocation("123 Main St Apt 5, Springfield, IL 62704");
if(!home||!written||!neighbour) throw new Error("This example did not parse.");
console.log(isSameAddress(home,written)); // true: one flat, written two ways
console.log(isSameAddress(home,neighbour)); // false: another flat
```

- A different house number, direction, unit, floor, lot, PO box, site or rural route is another place, even when the rest matches. A letter or a fraction is part of the number.
- If only one address has a number, a unit, a floor, a lot, a box, a site or a route, the two are not treated as the same.
- A street or city name may hold a typing mistake: one edit in a name of five letters or more, two in a name of nine or more. Shorter names, numbered streets and Japanese or Korean names must match, so `Main` and `Maine` are different streets.
- A different street type (`St`, `Ave`), city or state is another place.
- Two different postal codes or ZIP+4s are two places. A postal code, a street type or a direction that only one address has is listed in `differences` but does not by itself make two places.
- A care-of name does not count, but a number in it does. Where a `c/o` or `Attn` line cannot be split (`Attn: Mail Room 5th Floor 200 W Madison St`), its numbers stay in `street`, and it is compared by those numbers and its exact name, with no allowance for a typing mistake.

The similarity score can be high for two different places, so use `isSame` to decide. Comparison options govern normalization, punctuation and fuzzy matching. Inspect differences when deciding whether to combine records; a similarity score is not a registry-backed identity. Keep apartment/unit and postal-region fields rather than matching only a street label. Use country comparison helpers for country-specific fields.

## Retain original text

Cleaning provides a normalized rendering and native details. Preserve the submitted text when your workflow needs audit or correction. Do not overwrite private addresses with a guessed result after a parse failure. The original [migration guide](../MIGRATING_FROM_PARSE_ADDRESS.md) describes compatibility with parse-address.
