import { describe, expect, it } from "vitest";

import { parseLocation } from "../../parser";
import type { ParsedAddress } from "../../types";
import { isSameAddress } from "../../utils/address-comparison";
import { formatAddress, formatCanadaPost, formatUSPS } from "../../utils/address-formatting";

// The same addresses on every run, and on every computer.
let seed = 7;
const random = (below: number): number => {
  seed = (seed * 48_271) % 2_147_483_647;
  return seed % below;
};
const pick = <T>(choices: readonly T[]): T => choices[random(choices.length)];

const STREETS = ["Main St", "Queen St W", "N Oak Ave", "Lake Shore Blvd W", "St. John's Ave", "River Rd", "5th Ave"];
const PLACES = [
  "Seattle, WA 98101",
  "New York, NY 10001-1234",
  "Austin, TX 78701",
  "Toronto, ON M5H 2N2",
  "Halifax, NS B3H 1A1",
  "Lakefield, ON K0L 2H0",
];
const DELIVERY: ((number: number) => string)[] = [
  (n) => `${n} ${pick(STREETS)}`,
  (n) => `${n} ${pick(STREETS)} Apt ${1 + random(90)}`,
  (n) => `${n} ${pick(STREETS)}, Suite ${1 + random(90)}, Building ${pick(["A", "B", "2"])}`,
  (n) => `Trlr ${1 + random(9)}, ${n} ${pick(STREETS)}, Bldg ${1 + random(9)}`,
  (n) => `${n} ${pick(STREETS)} RR ${1 + random(9)}`,
  () => `RR ${1 + random(9)} Box ${1 + random(400)}`,
  () => `PO Box ${1 + random(400)}`,
  (n) => `${n} ${pick(STREETS)} #${1 + random(90)}`,
];
const addresses = Array.from({ length: 1500 }, () => {
  const careOf = random(4) === 0 ? pick(["c/o Al Lee, ", "Attn: Mail Room, "]) : "";
  return `${careOf}${pick(DELIVERY)(1 + random(9000))}, ${pick(PLACES)}`;
});

const parsed = (text: string): ParsedAddress => parseLocation(text) as ParsedAddress;
// What was written is kept in `unit`, and may be written back in another of its spellings.
const read = (text: string): ParsedAddress => ({ ...parsed(text), unit: undefined });

describe("An address written out and read again", () => {
  const writers = {
    formatAddress: (address: ParsedAddress) => formatAddress(address).singleLine,
    formatUSPS: (address: ParsedAddress) => formatUSPS(address).lines.join(", "),
    formatCanadaPost: (address: ParsedAddress) => formatCanadaPost(address).lines.join(", "),
  };
  it("is the same address by formatAddress, and writes the same text", () => {
    const wrong = addresses.filter((text) => {
      const written = writers.formatAddress(parsed(text));
      return (
        JSON.stringify(read(written)) !== JSON.stringify(read(text)) || writers.formatAddress(parsed(written)) !== written
      );
    });
    expect(wrong).toEqual([]);
  });
  for (const name of ["formatUSPS", "formatCanadaPost"] as const) {
    it(`is the same place by ${name}, and writes the same text`, () => {
      const wrong = addresses.filter((text) => {
        // Canada Post writes Canada's addresses, and USPS those of the United States.
        if ((name === "formatUSPS") === /[A-Z]\d[A-Z] \d[A-Z]\d$/.test(text)) return false;
        const written = writers[name](parsed(text));
        return !isSameAddress(parsed(text), parsed(written)) || writers[name](parsed(written)) !== written;
      });
      expect(wrong).toEqual([]);
    });
  }
});
