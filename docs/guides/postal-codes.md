---
title: Postal codes and regions
section: how-to
order: 21
description: Reading, checking and placing ZIP and postal codes.
---

## Reading codes

The parser extracts ZIP/postal codes from addresses and provides validation information:

## US ZIP codes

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

## Canadian postal codes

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

## Validation fields

The parser provides these validation-related fields:

| Field      | Description                                | Example                         |
| ---------- | ------------------------------------------ | ------------------------------- |
| `zip`      | ZIP or postal code extracted by the parser | `"12345"`, `"M5V 1A1"`          |
| `plus4`    | ZIP+4 extension (US only)                  | `"6789"`                        |
| `zipValid` | Whether ZIP/postal follows standard format | `true`, `false`                 |
| `country`  | Detected country based on format           | `"US"`, `"CA"`                  |

## Format standards

**Valid US ZIP formats:**

- 5 digits: `12345`
- ZIP+4: `12345-6789` or `123456789`

**Canadian postal-code input forms:**

- Standard: `A1A 1A1` (letter-digit-letter space digit-letter-digit)
- No separator or a hyphen: `A1A1A1` or `A1A-1A1` (normalized to `A1A 1A1`)

`zipValid` describes the code the parser extracted. When the postal code is a separate input, pass the full value to `validatePostalCode` to check its shape.

## Which region a code belongs to

A Canadian postal code's first letter, and a US ZIP code's first three digits, name the province or state they belong to. The lookups go both ways:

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

`validateAddress` uses them: an address whose code belongs to another region gets a `POSTAL_REGION_MISMATCH` warning, or an error with `strictPostalValidation: true`.

```js
import { validateAddress } from "@johnmorrisdotca/address-plus";

validateAddress("1 Main St, Beverly Hills, NY 90210").warnings;
// [{ field: 'zip', code: 'POSTAL_REGION_MISMATCH', message: 'ZIP code 90210 belongs to CA, not NY', severity: 'warning' }]
```
