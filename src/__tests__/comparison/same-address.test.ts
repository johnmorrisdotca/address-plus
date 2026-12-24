import { describe, expect, it } from "vitest";

import testData from "../../../test-data/utilities/same-address.json";
import { parseLocation } from "../../parser";
import type { CountryModule, ParsedAddress, ParseOptions } from "../../types";
import { compareAddresses, getAddressSimilarity } from "../../utils/address-comparison";
import { editDistance } from "../../utils/edit-distance";
import { allCases, COUNTRY_MODULES, parseCase } from "../corpus/corpus-support";

interface Pair {
  name: string;
  country: string;
  one: string;
  two: string;
  differs?: string[];
}

const parsed = (text: string, country: string): ParsedAddress => {
  const address = parseLocation(text, { country: country as ParseOptions["country"], countries: COUNTRY_MODULES });
  if (!address) throw new Error(`Did not parse: ${text}`);

  return address;
};

// The comparer of a country's own module, where the country has one.
const ownComparer = (country: string): CountryModule["compare"] | undefined =>
  COUNTRY_MODULES.find((module) => module.code === country)?.compare;

describe("The same place", () => {
  for (const pair of testData.tests.same as Pair[]) {
    it(`${pair.country} ${pair.name} [${pair.one}] [${pair.two}]`, () => {
      const one = parsed(pair.one, pair.country);
      const two = parsed(pair.two, pair.country);
      expect(compareAddresses(one, two).isSame).toBe(true);
      expect(compareAddresses(two, one).isSame).toBe(true);
    });
  }
});

describe("Two places", () => {
  for (const pair of testData.tests.different as Pair[]) {
    it(`${pair.country} ${pair.name} [${pair.one}] [${pair.two}]`, () => {
      const one = parsed(pair.one, pair.country);
      const two = parsed(pair.two, pair.country);
      for (const result of [compareAddresses(one, two), compareAddresses(two, one)]) {
        expect(result.isSame).toBe(false);
        expect(result.similarity.isMatch).toBe(false);
        expect(["exact", "strong"]).not.toContain(result.matchType);
        expect(result.similarity.differences.map((difference) => difference.field)).toEqual(
          expect.arrayContaining(pair.differs as string[]),
        );
      }
      expect(ownComparer(pair.country)?.(one, two).isSame ?? false).toBe(false);
    });
  }
});

it("texts that were not parsed are never the same", () => {
  const [one, two] = ["1 Oak St, Boston, MA", "99 Elm St, Austin, TX"] as unknown as ParsedAddress[];
  expect(compareAddresses(one, two).isSame).toBe(false);
  expect(getAddressSimilarity(one, two).score).toBe(0);
});

describe("The corpus", () => {
  const countries = ["us", "canada", "japan", "au", "gb", "fr", "de", "nl", "es", "it", "nz", "in", "kr", "br"];
  const parts = ["number", "street", "secUnitNum"] as const;

  for (const country of countries) {
    const addresses = allCases(country)
      .map((testCase) => parseCase(testCase, country))
      .filter((address): address is ParsedAddress => address !== null);

    it(`${country}: every address is the same as itself`, () => {
      const wrong = addresses.filter((address) => !compareAddresses(address, { ...address }).isSame);
      expect(wrong).toEqual([]);
    });

    it(`${country}: neighbours that differ in number, street or unit are never the same`, () => {
      const written = (address: ParsedAddress, part: (typeof parts)[number]): string =>
        (address[part] ?? "")
          .toUpperCase()
          .replace(/STR(?:ASSE|AAT)\b/, "STR")
          .replace(/[^\p{L}\p{N}]/gu, "");
      // Neighbours in the file that both have a part and write it differently, by more than a typing mistake can
      const wrong = addresses.slice(1).flatMap((address, at) => {
        const before = addresses[at];
        const differs = parts.some((part) => {
          const [one, two] = [written(before, part), written(address, part)];

          if (!one || !two || one === two) return false;

          return part !== "street" || Math.min(one.length, two.length) < 5 || editDistance(one, two) > 2;
        });

        return differs && compareAddresses(before, address).isSame ? [[before, address]] : [];
      });
      expect(wrong).toEqual([]);
    });
  }
});
