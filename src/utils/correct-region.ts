// A misspelt state or province ("Ilinois", "Ontaro") is written as its code, for the address to be read again, so that
// it is not taken for the city.

import { CA_PROVINCE_NAMES } from "../constants/ca-provinces";
import { getProvinceFromPostalCode } from "../constants/postal-code-provinces";
import { isSubRegionName } from "../constants/sub-regions";
import { US_STATE_NAMES } from "../constants/us-states";
import { getStateFromZip } from "../constants/zip-code-states";
import { standardRegexes } from "../parsers/standard/patterns";
import { UNIT_PART_PATTERN } from "../patterns/address-patterns";

import { editDistance } from "./edit-distance";
import { normalizeRegion } from "./normalize-region";
import { splitStreetAndCity } from "./split-city";

const POSTAL_AT_END = /[\s,]+(?:(\d{5})(?:[-\s]?\d{4})?|([a-z]\d[a-z]\s?\d[a-z]\d))\s*$/i;
const NAME = /^\p{L}[\p{L}.' ]{3,}$/u;
// An address read with one of these has its state or province right, and needs no second look.
const REGION_CODES: ReadonlySet<string> = new Set([
  ...Object.values(US_STATE_NAMES),
  ...Object.values(CA_PROVINCE_NAMES),
]);

// normalizeRegion also reads a mistake in a short form, which would take "Park" for "Ark" (Arkansas) and "Hill"
// for "Ill": here the word must be close to a whole name, and in a name of five letters or fewer keep its first and
// last letters, since "Main" and "Mainz" are words of their own.
function nearName(typed: string, abbr: string): boolean {
  const word = typed.replace(/\./g, "").toLowerCase();
  const allowed = word.length <= 5 ? 1 : Math.floor(word.length / 4);

  return [...Object.entries(US_STATE_NAMES), ...Object.entries(CA_PROVINCE_NAMES)].some(
    ([name, code]) =>
      code === abbr &&
      editDistance(word, name, allowed) <= allowed &&
      (name.length > 5 || (word[0] === name[0] && word.at(-1) === name.at(-1))),
  );
}

// The text with a misspelt state or province corrected. It is taken for one only where the state is written, at the
// end of the last comma part before the postal code, and only when that code is the region's own; with no postal
// code, only when it is a comma part by itself after a city.
function correctMisspeltRegion(text: string): string {
  const postal = text.match(POSTAL_AT_END);
  const before = (postal ? text.slice(0, postal.index) : text).trimEnd();
  const parts = before.split(/[,\n]/);
  if (!postal && parts.length < 3) return text;

  const part = parts[parts.length - 1];
  const words = [...part.matchAll(/\S+/g)].slice(-3);
  const endings = words.map((word) => part.slice(word.index));
  const known = standardRegexes().onlyState;
  if (endings.some((ending) => known.test(ending.replace(/\./g, "")))) return text;

  for (const ending of endings) {
    const start = before.length - ending.length;
    // A street and at least a word of it must be left; a known borough or district is a real place
    if (!NAME.test(ending) || !/\p{L}/u.test(before.slice(0, start)) || isSubRegionName(ending.toLowerCase())) {
      continue;
    }
    const region = normalizeRegion(ending);
    if (!region || !nearName(ending, region.abbr)) continue;
    // With no comma the city must still be there, so that "12 West Main 04101" keeps its street
    if (parts.length === 1 && !splitStreetAndCity(before.slice(0, start).trim(), region.country === "CA").city) continue;
    if (postal) {
      const owner = postal[1] ? getStateFromZip(postal[1]) : getProvinceFromPostalCode(postal[2]);
      if (owner !== region.abbr) continue;
    } else {
      const city = parts[parts.length - 2].trim();
      if (ending !== part.trim() || /\d/.test(city) || UNIT_PART_PATTERN.test(city)) continue;
    }

    return `${before.slice(0, start)}${region.abbr}${text.slice(before.length)}`;
  }

  return text;
}

export { correctMisspeltRegion, REGION_CODES };
