import { describe, expect, it } from "vitest";

import {
  findJapanesePlaces,
  japanesePlaceTags,
  JP_DESIGNATED_CITIES,
  JP_MUNICIPALITIES,
  JP_PREFECTURES,
  JP_TAGS,
  type JapanesePlaceTag,
} from "../../jp";

const tags: readonly JapanesePlaceTag[] = JP_TAGS;
const byId = new Map(tags.map((tag) => [tag.id, tag]));
const all = [...JP_PREFECTURES, ...JP_DESIGNATED_CITIES, ...JP_MUNICIPALITIES];
const names = (text: string): string[] => findJapanesePlaces(text).map((place) => place.name);

describe("the kinds of Japanese place", () => {
  it("names every kind in four languages, with a reading, search words and a parent that exists", () => {
    expect(byId.size).toBe(tags.length);
    for (const tag of tags) {
      expect(tag.reading, tag.id).toMatch(/^[ぁ-ゖー]+$/);
      for (const language of ["en", "ja", "fr", "de"] as const) {
        expect(tag[language].trim(), tag.id).not.toBe("");
        expect(tag.search[language].length, tag.id).toBeGreaterThan(0);
      }
      if (tag.parent !== undefined) expect(byId.get(tag.parent)?.parent, tag.id).toBeUndefined();
    }
  });

  it("gives every record a kind with its parents, and uses every kind", () => {
    const used = new Set<string>();
    for (const place of all) {
      const held: readonly string[] = japanesePlaceTags(place);
      expect(held.length, place.name).toBeGreaterThan(0);
      for (const id of held) {
        const parent = byId.get(id)?.parent;
        if (parent !== undefined) expect(held, place.name).toContain(parent);
        used.add(id);
      }
    }
    expect([...used].sort()).toEqual([...byId.keys()].sort());
  });

  it("finds designated cities, special wards and villages", () => {
    expect(findJapanesePlaces("designated cities")).toEqual(JP_DESIGNATED_CITIES);
    expect(findJapanesePlaces("政令指定都市")).toEqual(JP_DESIGNATED_CITIES);
    expect(findJapanesePlaces("special wards")).toHaveLength(23);
    expect(findJapanesePlaces("arrondissements spéciaux")).toHaveLength(23);
    expect(findJapanesePlaces("Sonderbezirk")).toHaveLength(23);
    const villages = findJapanesePlaces("villages");
    expect(villages.length).toBeGreaterThan(150);
    expect(villages.every((place) => place.name.endsWith("村"))).toBe(true);
    expect(findJapanesePlaces("村")).toEqual(villages);
  });

  it("tells the four sorts of prefecture apart", () => {
    expect(findJapanesePlaces("prefectures")).toEqual(JP_PREFECTURES);
    expect(findJapanesePlaces("県")).toHaveLength(43);
    expect(names("都")).toEqual(["東京都"]);
    expect(names("府")).toEqual(["京都府", "大阪府"]);
    expect(japanesePlaceTags(JP_PREFECTURES[0])).toEqual(["circuit", "prefecture"]);
  });

  it("finds the everyday Japanese groupings", () => {
    const of = (...ids: string[]) => findJapanesePlaces("", { tag: ids as never });
    expect(findJapanesePlaces("町村")).toEqual(of("town", "village"));
    expect(findJapanesePlaces("市町村")).toEqual(of("city", "town", "village"));
    expect(findJapanesePlaces("市区町村")).toEqual(of("city", "special-ward", "town", "village"));
    expect(findJapanesePlaces("23区")).toHaveLength(23);
  });

  it("finds a place by code, name, kana or romaji", () => {
    expect(names("13")[0]).toBe("東京都");
    expect(names("オオサカフ")[0]).toBe("大阪府");
    expect(names("当別町")).toEqual(["石狩郡当別町"]);
    expect(names("sapporo")).toContain("札幌市");
  });

  it("matches word starts only, and nothing for a made-up, two-kind or one-letter search", () => {
    expect(names("apporo")).toEqual([]);
    expect(names("zzzz")).toEqual([]);
    expect(names("city village")).toEqual([]);
    expect(names("!?")).toEqual([]);
    expect(names("a")).toEqual([]);
  });

  it("filters by kind and prefecture and keeps everything for an empty search", () => {
    expect(findJapanesePlaces()).toHaveLength(all.length);
    expect(findJapanesePlaces("", { tag: [] })).toHaveLength(all.length);
    expect(findJapanesePlaces("", { prefecture: "13", tag: ["special-ward", "village"] })).toHaveLength(30);
  });
});
