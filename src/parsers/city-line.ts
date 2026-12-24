// A state or province after a comma, with or without a postcode, and no house number: "St. John's, NL A1C 1A1" is a
// city and "Grand Avenue, IL 60060" is a street.

import { buildPatterns } from "../patterns/pattern-builder";
import type { ParsedAddress, ParseOptions } from "../types";
import { detectCountry, parseStateProvince } from "../utils/parsing";

import { setZipAndPlus4 } from "./po-box-parser";
import { parseStandardAddress } from "./standard/standard-parser";

const POSTCODE = String.raw`\d{5}(?:[-\s]?\d{4})?|[a-z]\d[a-z]\s?\d[a-z]\d`;

// What opens a unit, a box, a route or a care-of line, and so is neither a city nor a street.
const NOT_A_PLACE_START =
  /^(?:(?:apt|suite|ste\.?\s+\p{L}$|unit|floor|bldg|lot|p\.?\s?o\.?|rr|hc|psc|cmr|site|attn|attention|care of|general delivery|gen\.?\s?del|poste restante|gd|uss|usns|uscgc)(?![\p{L}\p{N}'-])|c\/o)/iu;
// What opens a French street, or ends an English one, with or without a direction.
const STREET_START = /^(?:rue|ch|chemin|boul|boulevard|av|avenue)(?![\p{L}\p{N}'-])/iu;
const STREET_END =
  /(?:\s(?:st|ave|av|rd|dr|ln|blvd|ct|pl|hwy|pkwy|cir|ter|trl|cres|street|avenue|road|drive|boulevard|lane|highway|crescent|court)\.?(?:\s(?:[ns][ew]?|[ew]|north|south|east|west)\.?)?|^broadway)$/i;
// A building or a part of one. "Sioux Center" and "Rockville Centre" are towns, so one word before is not enough.
const BUILDING =
  /(?:\s(?:building|tower|plaza|university|hospital|library|museum|airport|mall|stadium)\.?|\S\s+\S+\s+(?:center|centre)\.?|^(?:rear|basement|lobby|penthouse))$/i;

let cachedLine: RegExp | null = null;

// A comma is what tells the city or street from the state.
function cityLine(): RegExp {
  const { stateAbbrev, stateFullName } = buildPatterns();
  const region = `(?:${stateAbbrev}|${stateFullName})\\.?`;
  cachedLine ??= new RegExp(
    `^([^,\\d#&/]{1,60}?)\\s*,\\s*${region}(?:[,\\s]+(${POSTCODE}))?$`,
    "iu",
  );

  return cachedLine;
}

// Split a street into its parts, by reading it as if a house number and a city stood around it.
function parseStreetOnly(street: string, state: string, options: ParseOptions): ParsedAddress | null {
  const result = parseStandardAddress(`1 ${street}, Town, ${state}`, options);
  if (result?.number !== "1" || result.city !== "Town") return null;
  delete result.number;
  delete result.city;

  return result;
}

// Read a city or a street with its state, or return null when the text is anything else.
function parseCityLine(text: string, options: ParseOptions = {}): ParsedAddress | null {
  const match = cityLine().exec(text);
  if (!match) return null;
  const [, name, abbrev, full, zip] = match;
  const place = name.trim();
  if (NOT_A_PLACE_START.test(place) || BUILDING.test(place)) return null;
  const { state } = parseStateProvince(abbrev ?? full);
  if (!state) return null;

  const isStreet = STREET_START.test(place) || STREET_END.test(place);
  // Two streets that cross are left to the intersection parser.
  if (isStreet && /\s(?:and|at)\s/i.test(place)) return null;
  const result = isStreet ? parseStreetOnly(place, state, options) : { city: place, state };
  if (!result) return null;
  if (zip) setZipAndPlus4(result, zip.toUpperCase(), options);
  result.country = detectCountry(result);

  return result;
}

export { parseCityLine };
