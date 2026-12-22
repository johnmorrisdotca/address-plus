// The kinds of Japanese prefecture and municipality, with their names and search words in the four languages of the
// address field. The kinds are this package's own, read from each record's code and name.

/**
 * A kind of prefecture or municipality, with its names, its Japanese reading and the words a search accepts for it.
 *
 * @example
 * ```ts
 * import { JP_TAGS, type JapanesePlaceTag } from "@johnmorrisdotca/address-plus/jp";
 *
 * const village: JapanesePlaceTag | undefined = JP_TAGS.find((tag) => tag.id === "village");
 * console.log(village?.ja);
 * // → "村"
 * ```
 */
type JapanesePlaceTag = {
  readonly id: string;
  readonly en: string;
  readonly ja: string;
  readonly fr: string;
  readonly de: string;
  /** The Japanese name as it is read, in hiragana. */
  readonly reading: string;
  /** The broader kind this one belongs to. */
  readonly parent?: string;
  readonly search: {
    readonly en: readonly string[];
    readonly ja: readonly string[];
    readonly fr: readonly string[];
    readonly de: readonly string[];
  };
};

/**
 * The kinds `findJapanesePlaces` knows.
 *
 * @example
 * ```ts
 * import { JP_TAGS } from "@johnmorrisdotca/address-plus/jp";
 *
 * console.log(JP_TAGS.filter((tag) => "parent" in tag && tag.parent === "ward").map((tag) => tag.id));
 * // → ["designated-city-ward","special-ward"]
 * ```
 */
const JP_TAGS = [
  {
    id: "prefecture",
    en: "Prefecture",
    ja: "都道府県",
    fr: "Préfecture",
    de: "Präfektur",
    reading: "とどうふけん",
    search: {
      en: ["prefectures"],
      ja: ["とどうふけん"],
      fr: ["préfectures"],
      de: ["Präfekturen"],
    },
  },
  {
    id: "metropolis",
    en: "Metropolis",
    ja: "都",
    fr: "Métropole",
    de: "Hauptstadtpräfektur",
    reading: "と",
    parent: "prefecture",
    search: {
      en: ["metropolises", "metropolis prefecture"],
      ja: ["東京都"],
      fr: ["métropoles"],
      de: ["Hauptstadtpräfekturen"],
    },
  },
  {
    id: "circuit",
    en: "Circuit",
    ja: "道",
    fr: "Préfecture (dō)",
    de: "Präfektur (Dō)",
    reading: "どう",
    parent: "prefecture",
    search: {
      en: ["circuits"],
      ja: ["北海道"],
      fr: ["préfectures (dō)"],
      de: ["Dō-Präfekturen"],
    },
  },
  {
    id: "urban-prefecture",
    en: "Urban prefecture",
    ja: "府",
    fr: "Préfecture urbaine",
    de: "Stadtpräfektur",
    reading: "ふ",
    parent: "prefecture",
    search: {
      en: ["urban prefectures"],
      ja: ["二府"],
      fr: ["préfectures urbaines"],
      de: ["Stadtpräfekturen"],
    },
  },
  {
    id: "ken",
    en: "Prefecture (ken)",
    ja: "県",
    fr: "Préfecture (ken)",
    de: "Präfektur (Ken)",
    reading: "けん",
    parent: "prefecture",
    search: {
      en: ["ken"],
      ja: ["43県"],
      fr: ["ken"],
      de: ["Ken-Präfekturen"],
    },
  },
  {
    id: "city",
    en: "City",
    ja: "市",
    fr: "Ville",
    de: "Stadt",
    reading: "し",
    search: {
      en: ["cities"],
      ja: ["都市", "市町村", "市区町村"],
      fr: ["villes"],
      de: ["Städte"],
    },
  },
  {
    id: "designated-city",
    en: "Designated city",
    ja: "政令指定都市",
    fr: "Ville désignée",
    de: "Regierungsdesignierte Großstadt",
    reading: "せいれいしていとし",
    parent: "city",
    search: {
      en: ["designated cities"],
      ja: ["指定都市", "政令市"],
      fr: ["villes désignées"],
      de: ["designierte Städte"],
    },
  },
  {
    id: "ward",
    en: "Ward",
    ja: "区",
    fr: "Arrondissement",
    de: "Stadtbezirk",
    reading: "く",
    search: {
      en: ["wards"],
      ja: ["行政区と特別区"],
      fr: ["arrondissements"],
      de: ["Stadtbezirke"],
    },
  },
  {
    id: "designated-city-ward",
    en: "Designated-city ward",
    ja: "行政区",
    fr: "Arrondissement de ville désignée",
    de: "Bezirk einer designierten Stadt",
    reading: "ぎょうせいく",
    parent: "ward",
    search: {
      en: ["designated city ward", "designated city wards"],
      ja: ["政令指定都市の区"],
      fr: ["arrondissements de villes désignées"],
      de: ["Bezirke designierter Städte"],
    },
  },
  {
    id: "special-ward",
    en: "Special ward",
    ja: "特別区",
    fr: "Arrondissement spécial",
    de: "Sonderbezirk",
    reading: "とくべつく",
    parent: "ward",
    search: {
      en: ["special wards"],
      ja: ["東京23区", "23区", "市区町村"],
      fr: ["arrondissements spéciaux"],
      de: ["Sonderbezirke"],
    },
  },
  {
    id: "town",
    en: "Town",
    ja: "町",
    fr: "Bourg",
    de: "Kleinstadt",
    reading: "まち",
    search: {
      en: ["towns"],
      ja: ["ちょう", "町村", "市町村", "市区町村"],
      fr: ["bourgs"],
      de: ["Kleinstädte"],
    },
  },
  {
    id: "village",
    en: "Village",
    ja: "村",
    fr: "Village",
    de: "Dorf",
    reading: "むら",
    search: {
      en: ["villages"],
      ja: ["そん", "町村", "市町村", "市区町村"],
      fr: ["villages"],
      de: ["Dörfer"],
    },
  },
  {
    id: "district",
    en: "Town or village in a district",
    ja: "郡の町村",
    fr: "Commune d’un district",
    de: "Gemeinde in einem Landkreis",
    reading: "ぐんのちょうそん",
    search: {
      en: ["district", "districts"],
      ja: ["郡", "ぐん"],
      fr: ["district", "districts"],
      de: ["Landkreis", "Landkreise"],
    },
  },
] as const satisfies readonly JapanesePlaceTag[];

/**
 * The ID of one of the kinds in `JP_TAGS`.
 *
 * @example
 * ```ts
 * import type { JapanesePlaceTagId } from "@johnmorrisdotca/address-plus/jp";
 *
 * const kind: JapanesePlaceTagId = "special-ward";
 * console.log(kind);
 * // → "special-ward"
 * ```
 */
type JapanesePlaceTagId = (typeof JP_TAGS)[number]["id"];

// A one-syllable reading is also other words (と is 戸, し is 死), so a search by it would mislead.
const UNSEARCHED_READINGS: ReadonlySet<string> = new Set(["metropolis", "circuit", "urban-prefecture", "ken", "city", "ward"]);

export { JP_TAGS, UNSEARCHED_READINGS };
export type { JapanesePlaceTag, JapanesePlaceTagId };
