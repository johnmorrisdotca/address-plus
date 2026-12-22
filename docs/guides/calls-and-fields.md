---
title: Calls and address fields
section: explanation
order: 20
description: The two main calls and the fields they return.
---

## `parseLocation(address: string, options?: ParseOptions): ParsedAddress | null`

Parses a single address string into structured components.

**Parameters:**

- `address` (string): The address string to parse
- `options` (`ParseOptions`): Controls country selection, field names and parsing behavior

**Returns:**

- `ParsedAddress | null`: Parsed address object or null if parsing fails

## `parseIntersection(intersection: string, options?: ParseOptions): ParsedIntersection | null`

Parses a street intersection string into structured components.

**Parameters:**

- `intersection` (string): The intersection string to parse
- `options` (`ParseOptions`): Parsing options, including strict postal-code handling

**Returns:**

- `ParsedIntersection | null`: Parsed intersection object or null if parsing fails

## Address components

The parser returns structured objects with the following possible fields:

## Standard address fields

| Field           | Description                  | Example                                           |
| --------------- | ---------------------------- | ------------------------------------------------- |
| `number`        | House/building number        | `"123"`, `"123 1/2"`, `"N95W18855"`               |
| `prefix`        | Directional prefix           | `"N"`, `"SE"`, `"NW"`                             |
| `street`        | Street name                  | `"Main"`, `"Broadway"`, `"Martin Luther King Jr"` |
| `type`          | Street type (abbreviated)    | `"St"`, `"Ave"`, `"Blvd"`, `"Dr"`                 |
| `suffix`        | Directional suffix           | `"N"`, `"SW"`, `"E"`                              |
| `secUnitType`   | Secondary unit type          | `"Apt"`, `"Suite"`, `"Unit"`, `"#"`               |
| `secUnitNum`    | Secondary unit number        | `"4B"`, `"100"`, `"C-22"`                         |
| `city`          | City name                    | `"New York"`, `"Los Angeles"`                     |
| `state`         | State/province (abbreviated) | `"NY"`, `"CA"`, `"QC"`, `"ON"`                    |
| `zip`           | ZIP/postal code              | `"10001"`, `"90210"`, `"H3C 1G1"`                 |
| `plus4`         | ZIP+4 extension              | `"1234"`                                          |
| `country`       | Country code                 | `"US"`, `"CA"`                                    |
| `place`         | Facility/landmark name       | `"Empire State Building"`, `"Central Park"`       |

## Intersection fields

| Field     | Description        | Example      |
| --------- | ------------------ | ------------ |
| `street1` | First street name  | `"Main"`     |
| `type1`   | First street type  | `"St"`       |
| `street2` | Second street name | `"Broadway"` |
| `type2`   | Second street type | `"Ave"`      |
| `city`    | City name          | `"New York"` |
| `state`   | State/province     | `"NY"`       |
| `zip`     | ZIP/postal code    | `"10001"`    |

## Record-list downloads

The demo saves bulk address tables as Markdown tables or executable SQL beside CSV and JSON. See [formats and database import](../list-downloads.md), including the MySQL settings.
