---
title: Using the parser
section: how-to
order: 19
description: JavaScript, TypeScript and CommonJS examples.
---

## JavaScript (ES6+)

```js
import { parseLocation, parseIntersection } from "@johnmorrisdotca/address-plus";

// Parse a standard address
const result = parseLocation("123 Main Street, Anytown, NY 12345");
console.log(result);
// {
//   number: '123',
//   street: 'Main',
//   type: 'St',
//   city: 'Anytown',
//   state: 'NY',
//   zip: '12345',
//   zipValid: true,
//   country: 'US'
// }

// Parse address with facility name
const facility = parseLocation("Empire State Building, 350 5th Avenue, New York NY 10118");
console.log(facility);
// {
//   place: 'Empire State Building',
//   number: '350',
//   street: '5th',
//   type: 'Ave',
//   city: 'New York',
//   state: 'NY',
//   zip: '10118',
//   zipValid: true,
//   country: 'US'
// }

// Parse intersection
const intersection = parseIntersection("Main St & Broadway, New York NY");
console.log(intersection);
// {
//   street1: 'Main',
//   type1: 'St',
//   street2: 'Broadway',
//   type2: '',
//   city: 'New York',
//   state: 'NY'
// }
```

## TypeScript

```ts
import { parseLocation, parseIntersection, type ParsedAddress, type ParsedIntersection } from "@johnmorrisdotca/address-plus";

// Typed address parsing
const address: ParsedAddress | null = parseLocation("1600 Pennsylvania Ave NW, Washington DC 20500");

if (address && "street" in address) {
  // TypeScript knows this is a standard address, not an intersection
  console.log(`Number: ${address.number}`);
  console.log(`Street: ${address.street} ${address.type}`);
  console.log(`City: ${address.city}, ${address.state} ${address.zip}`);
}

// Typed intersection parsing
const intersection: ParsedIntersection | null = parseIntersection("5th St and Broadway");

if (intersection) {
  console.log(`Intersection: ${intersection.street1} & ${intersection.street2}`);
}

// Canadian address with types
const canadianAddress = parseLocation("123 Rue Saint-Jacques, Montréal QC H3C 1G1");
console.log(canadianAddress);
// {
//   number: '123',
//   street: 'Saint-Jacques',
//   type: 'Rue',
//   city: 'Montréal',
//   state: 'QC',
//   zip: 'H3C 1G1',
//   zipValid: true,
//   country: 'CA'
// }
```

## Node.js (CommonJS)

```js no-run cjs
const { parseLocation, parseIntersection } = require("@johnmorrisdotca/address-plus");

// Parse addresses in Node.js
const address = parseLocation("456 Oak Street, Suite 100, Boston MA 02101");
console.log(address);
// {
//   number: '456',
//   street: 'Oak',
//   type: 'St',
//   secUnitType: 'Suite',
//   secUnitNum: '100',
//   unit: 'Suite 100',
//   city: 'Boston',
//   state: 'MA',
//   zip: '02101',
//   zipValid: true,
//   country: 'US'
// }

// Batch processing
const addresses = [
  "123 Main St, New York NY 10001",
  "456 Broadway Ave, Los Angeles CA 90210",
  "789 First Street, Chicago IL 60601",
];

const parsed = addresses.map((addr) => parseLocation(addr));
console.log(parsed);
```
