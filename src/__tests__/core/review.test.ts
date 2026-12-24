import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import testData from "../../../test-data/utilities/review.json";
import { looksJapanese, parseJapaneseAddress } from "../../jp/parse";
import { parseKoreanAddress } from "../../kr";
import { parseParenthetical } from "../../utils/parsing";
import { parseAustralianAddress } from "../../au";
import { parseInformalAddress, parseIntersection, parseLocation } from "../../parser";
import { getStatesForAustralianPostcode } from "../../constants/au";
import type { ParsedAddress } from "../../types";
import { compareAddresses, isSameAddress } from "../../utils/address-comparison";
import { formatAddress, formatCanadaPost } from "../../utils/address-formatting";
import { cleanAddress } from "../../utils/clean-address";

const { tests } = testData;
const parsed = (text: string): ParsedAddress => parseLocation(text) as ParsedAddress;

describe("Two places", () => {
  for (const pair of tests.different) {
    it(pair.name, () => {
      expect(compareAddresses(parsed(pair.one), parsed(pair.two)).isSame).toBe(false);
    });
  }
  for (const pair of tests.objectsDifferent) {
    it(pair.name, () => {
      expect(compareAddresses(pair.one, pair.two).isSame).toBe(false);
    });
  }
});

describe("Every address is itself", () => {
  it("in all the test data", () => {
    const texts = new Set<string>();
    const walk = (value: unknown): void => {
      if (typeof value === "string") {
        if (/[,\d]/.test(value) && value.length < 300) texts.add(value);
      } else if (value && typeof value === "object") Object.values(value).forEach(walk);
    };
    const root = join(import.meta.dirname, "../../../test-data");
    for (const file of readdirSync(root, { recursive: true, encoding: "utf8" })) {
      if (file.endsWith(".json")) walk(JSON.parse(readFileSync(join(root, file), "utf8")));
    }
    const unequal = [...texts].filter((text) => {
      const address = parseLocation(text);
      return address !== null && !isSameAddress(address, address);
    });
    expect(unequal).toEqual([]);
  }, 60_000);

  it("and no two numbers after a care-of line are one place", () => {
    const { openings, names, separators, lines, ending } = tests.careOfMatrix;
    const wrong: string[] = [];
    for (const opening of openings) {
      for (const name of names) {
        for (const separator of separators) {
          for (const line of lines) {
            const [one, two] = ["41", "57"].map((n) => opening + name + separator + line.replace("{n}", n) + ending);
            const [first, second] = [parsed(one), parsed(two)];
            if (!isSameAddress(first, first) || isSameAddress(first, second)) wrong.push(one);
          }
        }
      }
    }
    expect(wrong).toEqual([]);
  }, 60_000);
});

describe("Every part is read", () => {
  for (const { name, input, expected } of tests.parsed) {
    it(name, () => {
      const result = parsed(input) as Record<string, unknown>;
      for (const [field, value] of Object.entries(expected)) expect(result[field] ?? null).toBe(value);
    });
  }
});

describe("Every delivery part is written", () => {
  for (const { name, input, expected } of tests.formatted) {
    it(name, () => {
      expect(formatAddress(parsed(input)).singleLine).toBe(expected);
    });
  }
  it("Canada Post's care-of line above the street", () => {
    expect(formatCanadaPost(parsed("c/o Al Lee, 123 Main St, Toronto, ON M5H 2N2")).lines.slice(0, 2)).toEqual([
      "C/O AL LEE",
      "123 MAIN ST",
    ]);
  });
  it("a postal code with no province", () => {
    expect(formatCanadaPost({ city: "Toronto", zip: "M5H 2N2" }).lastLine).toBe("Toronto  M5H 2N2");
  });
});

describe("Cleaning keeps what was written", () => {
  for (const { name, input, expected } of tests.cleaned) {
    it(name, () => {
      expect(cleanAddress(input)).toBe(expected);
    });
  }
  for (const { name, input, expected } of tests.expanded) {
    it(name, () => {
      expect(cleanAddress(input, { expandAbbreviations: true })).toBe(expected);
    });
  }
});

describe("Words every object has, and values that are not text", () => {
  it("compares a unit type named constructor", () => {
    const address = { number: "1", street: "Main", secUnitType: "constructor", secUnitNum: "1" };
    expect(compareAddresses(address, address).isSame).toBe(true);
  });
  it("finds no state for a postcode named constructor", () => {
    expect(getStatesForAustralianPostcode("constructor")).toEqual([]);
  });
  it("reads nothing from a value that is not text", () => {
    const notText = 5 as unknown as string;
    expect([cleanAddress(notText), parseInformalAddress(notText), parseIntersection(notText)]).toEqual(["", null, null]);
  });
  // Ideographic spaces, which the patterns after the first tidying do not all take for one run.
  it("reads a long run of wide spaces quickly", () => {
    const text = `1 Main St${"\u3000".repeat(20_000)}x`;
    const started = performance.now();
    parseLocation(text);
    cleanAddress(text);
    expect(performance.now() - started).toBeLessThan(1000);
  });
  it("reads a long run of wide spaces quickly in a country's parser", () => {
    const started = performance.now();
    parseAustralianAddress(`1 Main St${"\u3000".repeat(20_000)}x`);
    expect(performance.now() - started).toBeLessThan(1000);
  });
});

// Each took many seconds: the time grew with the square of the run's length.
describe("A long run from outside is read quickly", () => {
  const runs: [string, (text: string) => unknown, string][] = [
    ["commas in a Japanese address", parseJapaneseAddress, `東京都千代田区1${" ,".repeat(20_000)}x`],
    ["ideographic commas", parseLocation, `東京都千代田区1${"、".repeat(40_000)}x`],
    ["commas", parseLocation, `1 Main${" ,".repeat(20_000)}x`],
    ["dots", parseLocation, `1 Main${".".repeat(40_000)}x`],
    ["words with no number", parseLocation, "st ".repeat(14_000)],
    ["spaces at a crossing", parseIntersection, `1 Main${" ".repeat(40_000)}x`],
    ["spaces in romaji", looksJapanese, `1 Main${" ".repeat(40_000)}x`],
    ["brackets", parseLocation, `1 Main${"( ".repeat(20_000)}x`],
  ];
  runs.push(
    ["brackets taken for a note", parseParenthetical, "( ".repeat(20_000)],
    ["digits in a Korean address", parseKoreanAddress, "1".repeat(40_000)],
    ["brackets in a Korean address", parseKoreanAddress, `1 Main${"( ".repeat(20_000)}x`],
  );
  for (const [name, read, text] of runs) {
    it(name, () => {
      const started = performance.now();
      read(text);
      expect(performance.now() - started).toBeLessThan(1000);
    });
  }
});
