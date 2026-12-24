// A city with its state or province and no street: "St. John's, NL A1C 1A1", "Toronto, ON".

import { buildPatterns } from "../patterns/pattern-builder";
import type { ParsedAddress, ParseOptions } from "../types";
import { detectCountry, parseStateProvince } from "../utils/parsing";

import { setZipAndPlus4 } from "./po-box-parser";

const POSTCODE = String.raw`\d{5}(?:[-\s]?\d{4})?|[a-z]\d[a-z]\s?\d[a-z]\d`;

// What opens a street, a unit, a box, a route or a care-of line, and so is no city.
const NOT_A_CITY_START =
  /^(?:(?:apt|suite|ste\.?\s+\p{L}$|unit|floor|bldg|lot|p\.?\s?o\.?|rr|hc|psc|cmr|site|rue|ch|chemin|boul|boulevard|av|avenue|attn|attention|care of|general delivery)(?![\p{L}\p{N}'-])|c\/o)/iu;
// What ends a street or a building's name.
const NOT_A_CITY_END =
  /(?:\s(?:st|ave|av|rd|dr|ln|blvd|ct|pl|hwy|pkwy|cir|ter|trl|cres|street|avenue|road|drive|boulevard|lane|highway|crescent|court|center|centre|building|tower|plaza|university|hospital|library|museum|airport|mall|stadium)\.?|^(?:broadway|rear|basement|lobby|penthouse))$/i;

let cachedLine: RegExp | null = null;

// A comma is what tells a city from the end of a street's name.
function cityLine(): RegExp {
  const { stateAbbrev, stateFullName } = buildPatterns();
  const region = `(?:${stateAbbrev}|${stateFullName})\\.?`;
  cachedLine ??= new RegExp(
    `^([^,\\d#&/]{1,60}?)\\s*,\\s*${region}(?:[,\\s]+(${POSTCODE}))?$`,
    "iu",
  );

  return cachedLine;
}

// Read a city line, or return null when the text is anything else.
function parseCityLine(text: string, options: ParseOptions = {}): ParsedAddress | null {
  const match = cityLine().exec(text);
  if (!match) return null;
  const [, city, abbrev, full, zip] = match;
  if (NOT_A_CITY_START.test(city) || NOT_A_CITY_END.test(city)) return null;
  const { state } = parseStateProvince(abbrev ?? full);
  if (!state) return null;

  const result: ParsedAddress = { city: city.trim(), state };
  if (zip) setZipAndPlus4(result, zip.toUpperCase(), options);
  result.country = detectCountry(result);

  return result;
}

export { parseCityLine };
