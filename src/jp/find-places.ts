// Browsing the Japanese tables by kind: every prefecture, designated city and municipality, found by name, reading,
// romaji, code or kind. The address lookups stay as they are.

import { JP_DESIGNATED_CITIES, JP_MUNICIPALITIES, JP_PREFECTURES } from "../constants/jp";
import type { JapaneseMunicipality, JapanesePrefecture } from "../types/japan";
import { JP_TAGS, UNSEARCHED_READINGS, type JapanesePlaceTag, type JapanesePlaceTagId } from "./place-tags";

/**
 * Filters for `findJapanesePlaces`.
 *
 * @example
 * ```ts
 * import { findJapanesePlaces, type FindJapanesePlacesOptions } from "@johnmorrisdotca/address-plus/jp";
 *
 * const options: FindJapanesePlacesOptions = { prefecture: "13", tag: "village" };
 * console.log(findJapanesePlaces("", options).length);
 * // → 7
 * ```
 */
type FindJapanesePlacesOptions = {
  /** Keep places of any of these kinds. An empty list leaves the filter open. */
  readonly tag?: JapanesePlaceTagId | readonly JapanesePlaceTagId[];
  /** Keep the places of one prefecture, by its JIS code. */
  readonly prefecture?: string;
};

const DESIGNATED_WARD = /^.+?市.+区$/;
const IN_DISTRICT = /^.+?郡(?=.+[町村]$)/;
const PREFECTURE_KINDS: Readonly<Record<string, JapanesePlaceTagId>> = { 都: "metropolis", 道: "circuit", 府: "urban-prefecture", 県: "ken" };

const PARENTS = new Map(
  (JP_TAGS as readonly JapanesePlaceTag[]).flatMap((tag) =>
    tag.parent === undefined ? [] : [[tag.id, tag.parent] as const],
  ),
);

const ownTags = (place: JapanesePrefecture | JapaneseMunicipality): JapanesePlaceTagId[] => {
  if (!("prefecture" in place)) return [PREFECTURE_KINDS[place.name.slice(-1)] ?? "ken"];
  const { name, prefecture } = place;
  if (DESIGNATED_WARD.test(name)) return ["designated-city-ward"];
  // Tokyo's wards are the only others: codes 13101 to 13123.
  if (name.endsWith("区")) return prefecture === "13" ? ["special-ward"] : ["ward"];
  if (name.endsWith("市")) {
    return JP_DESIGNATED_CITIES.some((city) => city.code === place.code) ? ["designated-city"] : ["city"];
  }
  const kind: JapanesePlaceTagId = name.endsWith("町") ? "town" : "village";

  return IN_DISTRICT.test(name) ? [kind, "district"] : [kind];
};

/**
 * The kinds of a prefecture or municipality, broader kinds included.
 *
 * @param place - A prefecture or municipality from the tables.
 * @returns Its kind IDs, sorted.
 *
 * @example
 * ```ts
 * import { findPrefecture, japanesePlaceTags } from "@johnmorrisdotca/address-plus/jp";
 *
 * console.log(japanesePlaceTags(findPrefecture("Osaka")!));
 * // → ["prefecture","urban-prefecture"]
 * ```
 */
function japanesePlaceTags(place: JapanesePrefecture | JapaneseMunicipality): JapanesePlaceTagId[] {
  const all = new Set<string>();
  for (const id of ownTags(place)) {
    for (let one: string | undefined = id; one !== undefined; one = PARENTS.get(one as never)) all.add(one);
  }

  return [...all].sort() as JapanesePlaceTagId[];
}

// Case, width, accents on Latin letters, katakana and hiragana, hyphens and punctuation all set aside.
const fold = (text: string): string =>
  text
    .normalize("NFKD")
    .replace(/(?<![\u3040-\u30ff])\p{M}/gu, "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[ァ-ヶ]/gu, (kana) => String.fromCharCode(kana.charCodeAt(0) - 0x60))
    .replace(/[^\p{L}\p{N}ー]+/gu, " ")
    .trim();

const kindsByTerm = new Map<string, JapanesePlaceTagId[]>();
for (const tag of JP_TAGS) {
  const { search } = tag;
  const reading = UNSEARCHED_READINGS.has(tag.id) ? [] : [tag.reading];
  const terms = [tag.id, tag.en, tag.ja, tag.fr, tag.de, ...reading, ...search.en, ...search.ja, ...search.fr, ...search.de];
  for (const term of new Set(terms.map(fold))) kindsByTerm.set(term, [...(kindsByTerm.get(term) ?? []), tag.id]);
}

/**
 * The prefectures, designated cities and municipalities that a code, a name, a reading, romaji or a kind finds: codes
 * first, then whole names, then names with a word beginning so, then places of the kind the whole text names. A kind is
 * named in English, Japanese, French or German. Places keep the table's order within a rank: prefectures, designated
 * cities, then municipalities.
 *
 * @param text - What to look for. An empty text keeps every place that passes the filters.
 * @param options - Kinds and a prefecture to keep.
 * @returns The matching places, best first.
 *
 * @example
 * ```ts
 * import { findJapanesePlaces } from "@johnmorrisdotca/address-plus/jp";
 *
 * console.log(findJapanesePlaces("designated cities").length);
 * // → 20
 * console.log(findJapanesePlaces("特別区").length);
 * // → 23
 * ```
 */
function findJapanesePlaces(
  text = "",
  options: FindJapanesePlacesOptions = {},
): (JapanesePrefecture | JapaneseMunicipality)[] {
  const asked: readonly JapanesePlaceTagId[] = typeof options.tag === "string" ? [options.tag] : (options.tag ?? []);
  const query = fold(text);
  if (query === "" && text.trim() !== "") return [];
  const named = kindsByTerm.get(query) ?? [];
  const found: { place: JapanesePrefecture | JapaneseMunicipality; rank: number }[] = [];
  for (const place of [...JP_PREFECTURES, ...JP_DESIGNATED_CITIES, ...JP_MUNICIPALITIES]) {
    const prefecture = "prefecture" in place ? place.prefecture : place.code;
    if (options.prefecture !== undefined && prefecture !== options.prefecture) continue;
    const tags = asked.length > 0 || named.length > 0 ? japanesePlaceTags(place) : [];
    if (asked.length > 0 && !asked.some((id) => tags.includes(id))) continue;

    let rank: number | undefined;
    if (query === "" || place.code === query) rank = 0;
    else {
      const names = [place.name, place.kana, place.romaji].map(fold);
      // A district's town or village is also written without its district.
      names.push(fold(place.name.replace(IN_DISTRICT, "")));
      if (names.includes(query)) rank = 1;
      else if (named.some((id) => tags.includes(id))) rank = 3;
      else if (named.length === 0 && query.length > 1 && names.some((name) => ` ${name}`.includes(` ${query}`))) rank = 2;
    }
    if (rank !== undefined) found.push({ place, rank });
  }

  return found.sort((left, right) => left.rank - right.rank).map(({ place }) => place);
}

export { findJapanesePlaces, japanesePlaceTags };
export type { FindJapanesePlacesOptions };
