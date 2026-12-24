import { describe, expect, it } from "vitest";

import testData from "../../../test-data/utilities/review.json";
import { parseInformalAddress, parseIntersection, parseLocation } from "../../parser";
import { getStatesForAustralianPostcode } from "../../constants/au";
import type { ParsedAddress } from "../../types";
import { compareAddresses } from "../../utils/address-comparison";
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
  it("reads a long run of wide spaces quickly", () => {
    const text = `1 Main St${"\u2003".repeat(10000)}x`;
    const started = performance.now();
    parseLocation(text);
    cleanAddress(text);
    expect(performance.now() - started).toBeLessThan(2000);
  });
});
