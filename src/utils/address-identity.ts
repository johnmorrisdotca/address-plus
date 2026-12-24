// Which parts of two addresses differ, and whether a difference makes them two places. A number, a unit or a box is
// an identity; a street's or a city's name may hold a typing mistake; a few parts are only listed.

import { DIRECTIONAL_MAP, SECONDARY_UNIT_TYPES, US_STREET_TYPES } from "../constants";
import type { AddressComparisonOptions, ParsedAddress } from "../types";

import { editDistance } from "./edit-distance";

// identity: differs, or only one side has it. both: differs when both have it. name: the same, but for a typing
// mistake. doors: a name, whose numbers still tell two places apart. listed: never makes two places.
type Rule = "identity" | "both" | "name" | "doors" | "listed";

const RULES: readonly (readonly [keyof ParsedAddress, Rule])[] = [
  ["number", "identity"],
  ["street", "name"],
  ["type", "both"],
  ["city", "name"],
  ["state", "both"],
  ["zip", "both"],
  ["prefix", "listed"],
  ["suffix", "listed"],
  ["fraction", "identity"],
  ["numberExtension", "identity"],
  ["secUnitType", "identity"],
  ["secUnitNum", "identity"],
  ["subBuilding", "identity"],
  ["staircase", "identity"],
  ["entrance", "identity"],
  ["floorType", "identity"],
  ["floor", "identity"],
  ["room", "identity"],
  ["lot", "identity"],
  ["postalBoxType", "identity"],
  ["postalBoxNum", "identity"],
  ["ruralRoute", "identity"],
  ["site", "identity"],
  ["compartment", "identity"],
  ["military", "identity"],
  ["bfpo", "identity"],
  ["station", "both"],
  ["rpo", "both"],
  ["building", "name"],
  ["dependentThoroughfare", "name"],
  ["lieuDit", "name"],
  ["locality", "name"],
  ["careOf", "doors"],
  ["place", "listed"],
  ["arrondissement", "listed"],
  ["plus4", "both"],
  ["secondary", "identity"],
  ["country", "listed"],
  ["street1" as keyof ParsedAddress, "name"],
  ["type1" as keyof ParsedAddress, "both"],
  ["street2" as keyof ParsedAddress, "name"],
  ["type2" as keyof ParsedAddress, "both"],
];

// A second unit names a door when it holds a number or ends in a letter of its own ("Building B").
const NAMES_A_DOOR = /\d|(?:^| )\p{L}$/u;

// The numbers and lettered units written inside a care-of name ("Store 12", "Al Lee Apt B").
const doorsIn = (name: string): string =>
  (name.match(/\d+|(?:\b(?:apt|suite|ste|unit|bldg|floor|room)|#)\W*\p{L}\b/giu) ?? []).join(" ").toLowerCase();

// A care-of line left in the street or the place was not taken apart, so the address behind it is not known.
const UNREAD_CARE_OF = /^(?:c\/o|care of|attn|attention)(?![\p{L}\p{N}])/iu;
const hasUnreadCareOf = ({ street, place }: ParsedAddress): boolean =>
  UNREAD_CARE_OF.test(street ?? "") || UNREAD_CARE_OF.test(place ?? "");

// Unit words that say no more than "#" does.
const PLAIN_UNITS = new Set(["#", "apartment", "appartement", "flat", "suite", "unit", "unite"]);
const BOX_WORDS = /^(?:p ?o ?box|post office box|post box|box|cp|case postale)$/;

const NAME_WORDS: Record<string, string> = {
  saint: "st",
  sainte: "ste",
  mount: "mt",
  fort: "ft",
  first: "1",
  second: "2",
  third: "3",
  fourth: "4",
  fifth: "5",
  sixth: "6",
  seventh: "7",
  eighth: "8",
  ninth: "9",
  tenth: "10",
};

// French Canada writes west as O.
const WEST: Record<string, string> = { o: "w", no: "nw", so: "sw" };

// Names in these scripts are short, and one character changes the place.
const NO_TYPOS = /[\d\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;

// One form for a text in any script: full width as half width, no accents (Japanese voicing marks stay), ß as ss.
function folded(text: string): string {
  return text
    .replace(/[¼½¾⅓⅔]/g, " $&")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .normalize("NFC")
    .replace(/⁄/g, "/")
    .replace(/ß/g, "ss")
    .replace(/\s+/g, " ")
    .trim();
}

// A number or a code: "12 A", "12-A" and "12a" are one, "12-1" and "121" are two.
function numberKey(value: string): string {
  return folded(value)
    .toLowerCase()
    .replace(/[#,]|(?<!\d)\.|\.(?!\d)/g, "")
    .replace(/-(?=\d+\/)/g, " ")
    .replace(/(\d)[\s-]+(?=\p{L}(?!\p{L}))/gu, "$1")
    .trim();
}

// A street's name and type. A type still in the name ("Queen Street" from a country module) is taken out of it.
function streetParts(address: ParsedAddress, options: Required<AddressComparisonOptions>): [string, string] {
  const words = folded(address.street ?? "").split(" ");
  let type = folded(address.type ?? "");
  if (options.normalizeStreetTypes) {
    const known = (word: string): boolean => Object.hasOwn(US_STREET_TYPES, word);
    const typeWord = (word: string): string => (known(word.toLowerCase()) ? US_STREET_TYPES[word.toLowerCase()] : word);
    const last = words[words.length - 1].toLowerCase();
    if (!type && words.length > 1 && known(last)) {
      type = US_STREET_TYPES[last];
      words.pop();
    }
    type = typeWord(type);
    // "County Road 12" and "County Rd 12"
    if (words.some((word) => /\d/.test(word))) words.splice(0, words.length, ...words.map(typeWord));
  }

  return [nameKey(words.join(" "), options), type.toLowerCase()];
}

function nameKey(value: string, options: Required<AddressComparisonOptions>): string {
  let text = folded(value);
  if (options.ignoreCase) text = text.toLowerCase();

  return text
    .split(" ")
    .map((word) => {
      const lower = word.toLowerCase();
      return Object.hasOwn(NAME_WORDS, lower) ? NAME_WORDS[lower] : word.replace(/^(\d+)(?:st|nd|rd|th)$/i, "$1");
    })
    .join(" ")
    .replace(/(?:strasse|straat)\b/g, "str");
}

// One edit for names of five letters or more, two for nine or more; none for shorter or numbered ones.
function sameName(one: string, two: string, options: Required<AddressComparisonOptions>): boolean {
  const first = one.replace(/[\s-]/g, "");
  const second = two.replace(/[\s-]/g, "");
  if (first === second) return true;
  // "Tower A" and "Tower B", "Avenue C" and "Avenue D"
  const exactOnly = (name: string): boolean => NO_TYPOS.test(name) || /(?:^| )\p{L}(?: |$)/u.test(name);
  if (!options.fuzzyMatching || exactOnly(one) || exactOnly(two)) return false;
  const length = Math.min(first.length, second.length);
  const allowed = length >= 9 ? 2 : length >= 5 ? 1 : 0;

  return allowed > 0 && editDistance(first, second, allowed) <= allowed;
}

// An intersection written the other way round is the same one: the second address's streets in the first's order.
function inOrderOf(one: ParsedAddress, two: ParsedAddress, options: Required<AddressComparisonOptions>): ParsedAddress {
  const { street1, type1, street2, type2 } = two as Record<string, string | undefined>;
  if (!street1 || !street2) return two;
  const swapped = { ...two, street1: street2, type1: type2, street2: street1, type2: type1 } as ParsedAddress;
  const agreeing = (other: ParsedAddress): number =>
    (["street1", "street2"] as unknown as (keyof ParsedAddress)[]).filter(
      (field) => partKey(one, field, options) === partKey(other, field, options),
    ).length;

  return agreeing(swapped) > agreeing(two) ? swapped : two;
}

// A ZIP+4 written whole in `zip` is the ZIP and its four digits.
function postcodePart({ zip, plus4 }: ParsedAddress, field: "zip" | "plus4"): string | undefined {
  const whole = zip && zip.length > 5 ? /^(\d{5})[-\s]?(\d{4})$/.exec(zip.trim()) : null;

  return field === "zip" ? (whole?.[1] ?? zip) : (plus4 ?? whole?.[2]);
}

// The form in which a part of an address is compared.
function partKey(
  address: ParsedAddress,
  field: keyof ParsedAddress,
  options: Required<AddressComparisonOptions>,
): string {
  if (field === "street") return streetParts(address, options)[0];
  if (field === "type") return streetParts(address, options)[1];
  // Station A is a place in some results and a station in others.
  const isStation = /^(?:station|stn|succ)\b/i.test(address.place ?? "");
  if (field === "station") return numberKey(address.station ?? (isStation ? (address.place ?? "") : ""));
  if (field === "place" && (isStation || address.place === address.building)) return "";
  if (field === "ruralRoute") return numberKey(address.ruralRoute ?? (address.rr ? `RR ${address.rr}` : ""));
  if (field === "secUnitNum") {
    return numberKey(address.secUnitNum ?? address.unit?.split(/[\s#]+/).pop() ?? "").replace(/(?<!\d)\s|\s(?!\d)/g, "");
  }
  const value = field === "zip" || field === "plus4" ? postcodePart(address, field) : address[field];
  if (typeof value !== "string") return "";
  // A note with no number ("rear door") says nothing about which door.
  if (field === "secondary") return NAMES_A_DOOR.test(value) ? numberKey(value) : "";
  if (field === "secUnitType") {
    const word = folded(value).toLowerCase().replace(/\./g, "");
    if (BOX_WORDS.test(word)) return "po box";

    return folded(Object.hasOwn(SECONDARY_UNIT_TYPES, word) ? SECONDARY_UNIT_TYPES[word] : word).toLowerCase();
  }
  if (field === "prefix" || field === "suffix") {
    const word = folded(value).toLowerCase();
    if (!options.normalizeDirections) return word;
    const short = (Object.hasOwn(DIRECTIONAL_MAP, word) ? DIRECTIONAL_MAP[word] : word).toLowerCase().replace(/[.\-\s]/g, "");

    return Object.hasOwn(WEST, short) ? WEST[short] : short;
  }
  if (field === "zip") return folded(value).toUpperCase().replace(/\s/g, "");
  if (field === "number" || field === "numberExtension" || field === "fraction") return numberKey(value);
  if (field === "city" || field === ("street1" as string) || field === ("street2" as string)) return nameKey(value, options);

  return nameKey(value, { ...options, ignoreCase: true });
}

// A unit's word differs only when it says something else: a floor, a lot or a box is not a flat.
function sameUnitType(one: string, two: string): boolean {
  if (!one || !two) return false;
  if (one === "#" || two === "#") return one !== "po box" && two !== "po box";

  return one === two || (PLAIN_UNITS.has(one) && PLAIN_UNITS.has(two));
}

// Two directions disagree when each side has one the other lacks: "N Main St" and "Main St N" do not.
function otherDirections(one: ParsedAddress, two: ParsedAddress, options: Required<AddressComparisonOptions>): boolean {
  const [first, second] = [one, two].map((address) => [
    partKey(address, "prefix", options),
    partKey(address, "suffix", options),
  ]);
  if ((first[0] && second[0] && first[0] !== second[0]) || (first[1] && second[1] && first[1] !== second[1])) {
    return true;
  }
  const missing = (from: string[], other: string[]): boolean => from.some((word) => word && !other.includes(word));

  return missing(first, second) && missing(second, first);
}

// The differences between two normalized addresses, and whether any of them makes them two places.
function compareParts(
  one: ParsedAddress,
  other: ParsedAddress,
  options: Required<AddressComparisonOptions>,
): { differences: { field: keyof ParsedAddress; key1: string; key2: string }[]; differentPlace: boolean } {
  const two = inOrderOf(one, other, options);
  const differences: { field: keyof ParsedAddress; key1: string; key2: string }[] = [];
  let differentPlace = otherDirections(one, two, options);
  for (const [field, rule] of RULES) {
    const key1 = partKey(one, field, options);
    const key2 = partKey(two, field, options);
    if (key1 === key2 || (field === "secUnitType" && sameUnitType(key1, key2))) continue;
    differences.push({ field, key1, key2 });
    if (rule === "identity" || (rule === "doors" && doorsIn(key1) !== doorsIn(key2))) differentPlace = true;
    else if (key1 && key2 && rule !== "listed" && rule !== "doors") {
      if (rule === "both" || !sameName(key1, key2, options)) differentPlace = true;
    }
  }

  return { differences, differentPlace };
}

// The street line of each address as it is scored. A type or a direction only one side has is left out: it is
// listed, and does not count against the two.
function streetLines(
  one: ParsedAddress,
  two: ParsedAddress,
  options: Required<AddressComparisonOptions>,
): [string, string] {
  const fields = ["number", "prefix", "street", "type", "suffix", "secUnitNum", "street1", "street2"] as (keyof ParsedAddress)[];
  const keys = [one, inOrderOf(one, two, options)].map((address) => fields.map((field) => partKey(address, field, options)));
  const optional = new Set<keyof ParsedAddress>(["prefix", "type", "suffix"]);
  const [first, second] = keys.map((own) =>
    own.filter((key, at) => key && !(optional.has(fields[at]) && !(keys[0][at] && keys[1][at]))).join(" "),
  );

  return [first, second];
}

export { compareParts, hasUnreadCareOf, NAMES_A_DOOR, nameKey, streetLines };
