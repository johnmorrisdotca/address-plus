// Main address parser implementation - based on the original parse-address library patterns. This file reads the country
// and the kind of address and hands it to the parser for it; the standard (US and Canadian) street address is read by the
// stages in src/parsers/standard/.

import { pickCountryModule } from "./country/pick";
import { looksJapanese, parseJapaneseAddress } from "./jp/parse";
import { parseCityLine } from "./parsers/city-line";
import { parseInformalAddress } from "./parsers/informal-address-parser";
import { parseIntersection } from "./parsers/intersection-parser";
import { parseMilitary } from "./parsers/military-parser";
import { createParser, parseAddress, parser, setParseLocationImpl } from "./parsers/parser-orchestrator";
import { parsePoBox } from "./parsers/po-box-parser";
import { parseRuralRoute } from "./parsers/rural-route-parser";
import { takeLeadingPlace } from "./parsers/standard/leading-place";
import { standardRegexes } from "./parsers/standard/patterns";
import { parseStandardAddress } from "./parsers/standard/standard-parser";
import { UNIT_SEPARATOR, UNIT_TYPE_KEYWORDS, UNIT_VALUE } from "./patterns/address-patterns";
import type { ParsedAddress, ParseOptions } from "./types";
import { toSnakeCase } from "./utils/case-converter";
import { correctMisspeltRegion, REGION_CODES } from "./utils/correct-region";
import { prepareInput } from "./utils/prepare-input";
import { abbreviateRegionConnectors } from "./utils/region-connectors";

// "c/o Al Lee," or "Attn: Al Lee," before an address. The address begins with a number, a route, a box, or a unit
// with the street's number after it. A name may hold commas ("c/o A, Acme Corp") only when the street's number
// follows, and never holds a street of its own.
const NAME_PART = String.raw`(?:(?!\p{Nd}[\p{L}\p{Nd}/-]*\s+[\p{L}\p{Nd}])[^,;])+?`;
const SEPARATOR = String.raw`(?:[,;]|\s-\s)\s*`;
const CIVIC = String.raw`\p{Nd}+[\p{L}\p{Nd}/-]*\s+[\p{L}\p{Nd}]`;
const UNIT_THEN_CIVIC = String.raw`(?:#\s*|(?:${UNIT_TYPE_KEYWORDS})${UNIT_SEPARATOR})${UNIT_VALUE}\s*[,;]?\s*${CIVIC}`;
const BOX_OR_ROUTE = String.raw`p\.?\s?o\.?\s?box|c\.?p\.?\s|case postale|(?:rr|r\.r\.|rural route|hc|highway contract|star route|psc|cmr|site)\s*#?\s*\d`;
const CARE_OF_LINE = new RegExp(
  String.raw`^(?:c/o|care of|attn|attention)(?![\p{L}\p{N}])[.:]?\s*(?:(${NAME_PART})${SEPARATOR}(?=\p{Nd}|${BOX_OR_ROUTE}|${UNIT_THEN_CIVIC})|(${NAME_PART}(?:[,;]${NAME_PART}){1,3}?)${SEPARATOR}(?=${CIVIC}|${BOX_OR_ROUTE}|${UNIT_THEN_CIVIC}))`,
  "iu",
);

/**
 * Parses a US, Canadian or Japanese address into its parts. The country is detected from the text (a state, a
 * province, a postal code, Japanese script or romaji designators) unless `options.country` names it. A Japanese
 * address fills its own fields (`prefecture`, `municipality`, `town`, `chome`, `ban`, `go`) and the shared ones that
 * stand for them. Australia and the United Kingdom are read too when their modules are passed in `options.countries`
 * (`australia` from `/au`, `unitedKingdom` from `/gb`): `options.country` picks one, or each module's own detection
 * decides, before the US, Canada and Japan are tried.
 *
 * @param address - The address as one string; commas, line breaks and full-width characters are all read.
 * @param options - How to parse: the country, strict postal codes, snake_case keys and the rest (see `ParseOptions`).
 * @returns The parts found, or `null` when the text is empty or holds nothing that can be read as an address. A part
 * that is not in the address is absent from the result, never an empty string.
 * @example
 * ```ts
 * import { parseLocation } from "@johnmorrisdotca/address-plus";
 *
 * console.log(parseLocation("1600 Pennsylvania Ave NW, Washington, DC 20500"));
 * // → {"number":"1600","street":"Pennsylvania","type":"Ave","suffix":"NW","city":"Washington","state":"DC","zip":"20500","zipValid":true,"country":"US"}
 * ```
 */
function parseLocation(address: string, options: ParseOptions = {}): ParsedAddress | null {
  if (!address || typeof address !== "string") {
    return null;
  }

  // One space for each run of spaces: the patterns below take far too long over thousands of them.
  let original = address.replace(/[^\S\r\n]{2,}|[^\S \r\n]/g, " ").replace(/ ?[\r\n][\s]*/g, "\n").trim();

  // Strip surrounding parentheses if present
  if (original.startsWith("(") && original.endsWith(")")) {
    original = original.slice(1, -1).trim();
  }

  // "N/A", "-", "?": no word of two letters and no digit is not an address.
  if (!/\p{L}{2}/u.test(original) && !/\d/.test(original)) {
    return null;
  }

  // A country read by a module the caller handed in (Australia, the United Kingdom): the hint names it, or the
  // module's own detection is sure of the address. Without countries, nothing here changes.
  const countryModule = pickCountryModule(original, options.country, options.countries);
  if (countryModule) return countryModule.parse(original, options);

  // Japan writes addresses differently enough to have a parser of its own.
  if (options.country === "JP" || (options.country !== "US" && options.country !== "CA" && looksJapanese(original))) {
    return parseJapaneseAddress(original, options);
  }

  // Tidy spacing, a trailing country, a province in parentheses and the comma placements that only
  // move a part around, so the parsers below see one form of each.
  const prepared = prepareInput(original);
  // "Newfoundland and Labrador" is a province, not two streets meeting: names holding a connector are
  // written as their code before anything else reads the text.
  const text = abbreviateRegionConnectors(prepared.text);
  const careOf = CARE_OF_LINE.exec(text);
  if (careOf) {
    const rest = parseLocation(text.slice(careOf[0].length), options);
    if (rest) {
      // A country named after the address was taken off the whole line, so the rest no longer says it.
      if (prepared.country) rest.country ||= prepared.country;
      return { ...rest, [options.useSnakeCase ? "care_of" : "careOf"]: (careOf[1] ?? careOf[2]).trim() };
    }
  }
  const result = readPrepared(text, prepared.country, options);
  if (result?.state && REGION_CODES.has(result.state)) return result;
  // A misspelt state or province is read a second time, with its code in place
  const corrected = correctMisspeltRegion(text);

  return corrected === text ? result : readPrepared(corrected, prepared.country, options);
}

// What opens a care-of line.
const CARE_OF_WORDS = /^(?:c\/o|care of|attn|attention)(?![\p{L}\p{N}])[.:]?\s*/iu;

// Whether a number of the line is in none of the fields that hold a street.
function losesANumber(result: ParsedAddress, line: string): boolean {
  const { prefix, street, type, suffix, place, secUnitNum, unit, secondary, zip, plus4 } = result;
  const kept = new Set([prefix, street, type, suffix, place, secUnitNum, unit, secondary, zip, plus4].join(" ").match(/\p{Nd}+/gu));

  return (line.match(/\p{Nd}+/gu) ?? []).some((number) => !kept.has(number));
}

// A care-of line the patterns above did not take off. Where the street's number was read, the name ran into it, and
// belongs in careOf. Where none was
// and a number of the line is in no field, it is kept whole in the street, so that no number in it is lost.
function settleCareOf(result: ParsedAddress, text: string): void {
  if (result.place && result.number && CARE_OF_WORDS.test(result.place)) {
    const name = result.place.replace(CARE_OF_WORDS, "");
    if (!name) return;
    result.careOf = name;
    delete result.place;
  } else if (!result.number && [result.street, result.place].some((part) => CARE_OF_WORDS.test(part ?? ""))) {
    let end = result.city ? text.lastIndexOf(result.city) : result.state || result.zip ? -1 : text.length;
    // A one-letter city is also the end of "WA".
    while (result.city && end > 0 && /\p{L}/u.test(text[end - 1])) end = text.lastIndexOf(result.city, end - 1);
    const line = end > 0 ? text.slice(0, end).replace(/(?<![\s,;-])[\s,;-]+$/, "") : "";
    if (!line || !losesANumber(result, line)) return;
    result.street = line;
    for (const field of ["type", "place", "secUnitType", "secUnitNum", "unit", "secondary"] as const) {
      delete result[field];
    }
  }
}

// Read a US or Canadian address whose text has been tidied.
function readPrepared(text: string, country: "US" | "CA" | undefined, options: ParseOptions): ParsedAddress | null {
  const finish = (result: ParsedAddress | null): ParsedAddress | null => {
    if (!result) return null;
    if (!result.country && country) result.country = country;
    settleCareOf(result, text);
    return options.useSnakeCase ? (toSnakeCase(result) as unknown as ParsedAddress) : result;
  };

  const cityOnly = parseCityLine(text, options);
  if (cityOnly) return finish(cityOnly);

  // Check for intersection first
  const regexes = standardRegexes();
  if (regexes.intersection.test(text)) {
    const result = parseIntersection(text, options);
    if (result && options.useSnakeCase) {
      return toSnakeCase(result) as unknown as ParsedAddress;
    }
    return result;
  }

  // Delivery lines that are not streets: military, rural and highway contract routes, PO boxes.
  const special = parseMilitary(text, options) ?? parseRuralRoute(text, options);
  if (special) return finish(special);

  // A place's name run straight into its address, with no comma: "Barboncino 781 Franklin Ave".
  const leadingPlace = takeLeadingPlace(text);
  const addressText = leadingPlace ? leadingPlace.rest : text;
  const withPlace = (result: ParsedAddress | null): ParsedAddress | null => {
    if (result && leadingPlace && !result.place) result.place = leadingPlace.place;
    return finish(result);
  };

  const poBoxMatch = addressText.match(regexes.poBoxStart);
  if (poBoxMatch) {
    return withPlace(parsePoBox(addressText, options));
  }

  // Try standard address parsing
  return withPlace(
    parseStandardAddress(addressText, options, country) || parseInformalAddress(addressText, options),
  );
}

// Inject parseLocation implementation to break circular dependency
setParseLocationImpl(parseLocation);

// Re-export main functions
export { createParser, parseAddress, parseInformalAddress, parseIntersection, parseLocation, parser };
