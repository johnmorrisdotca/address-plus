import { findPrefecture } from "../constants/jp/index.js";
import { REGIONS } from "../constants/regions.js";
import { UTILITY_PATTERNS } from "../patterns/parser-patterns";
import type { Region } from "../types/region.js";

import { editDistance } from "./edit-distance";

// Region normalization utilities for fuzzy matching

// Every region by its code and by its name, made on the first call. A code wins over a name, and the first
// region of two with the same code or name is kept, as a search from the top of the list finds them.
let regionsByText: Map<string, Region> | undefined;

function exactRegions(): Map<string, Region> {
  if (!regionsByText) {
    regionsByText = new Map();
    for (const region of REGIONS) {
      const abbr = region.abbr.toLowerCase();
      if (!regionsByText.has(abbr)) regionsByText.set(abbr, region);
    }
    for (const region of REGIONS) {
      const name = region.name.toLowerCase();
      if (!regionsByText.has(name)) regionsByText.set(name, region);
    }
  }
  return regionsByText;
}

// For each region's name, its length and the kinds of letter in it as a set of 32 bits, made on the first fuzzy
// match. They rule most names out before any letters are compared.
let regionLengths: Uint16Array | undefined;
let regionLetters: Int32Array | undefined;

// Two letters may share a bit, which only makes the count below smaller, never wrong.
function lettersOf(text: string): number {
  let bits = 0;
  for (let index = 0; index < text.length; index++) bits |= 1 << (text.charCodeAt(index) & 31);
  return bits;
}

// How many of the 32 bits are set.
function kinds(bits: number): number {
  const pairs = bits - ((bits >>> 1) & 0x55555555);
  const fours = (pairs & 0x33333333) + ((pairs >>> 2) & 0x33333333);
  return Math.imul((fours + (fours >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24;
}

/**
 * Finds the US state or Canadian province a name, code or misspelling means: `Calfornia`, `Que.`, `British Columbia`,
 * `nfld`.
 *
 * @param input - A state or province name, code or abbreviation, in English or French.
 * @returns Its code and country, or `null` when nothing is close enough.
 * @example
 * ```ts
 * import { normalizeRegion } from "@johnmorrisdotca/address-plus";
 *
 * console.log(normalizeRegion("Calfornia"));
 * // → {"abbr":"CA","country":"US"}
 * ```
 */
function normalizeRegion(input: string): { abbr: string; country: "CA" | "US" } | null {
  if (!input) {
    return null;
  }

  const clean = input.trim().replace(UTILITY_PATTERNS.REMOVE_PERIODS, "").toLowerCase();

  // Return null for empty strings after trimming
  if (clean === "") {
    return null;
  }

  // 1. Exact match on abbreviation, 2. exact match on full name
  const exact = exactRegions().get(clean);
  if (exact) {
    return { abbr: exact.abbr, country: exact.country };
  }

  // A Japanese prefecture's name is never a misspelt state or province: Osaka is not Alaska, nor Kyoto
  // Colorado.
  if (findPrefecture(clean)) {
    return null;
  }

  // 3. Fuzzy match on name: the whole input must be close to the whole name, within one edit for five
  // letters or fewer and within a quarter of its length beyond that. The closest name wins, and the first of
  // two equally close; each name is given up on as soon as it cannot beat the best so far.
  const threshold = clean.length <= 5 ? 1 : Math.max(1, Math.floor(clean.length / 4));
  regionLengths ??= Uint16Array.from(REGIONS, (region) => region.name.length);
  regionLetters ??= Int32Array.from(REGIONS, (region) => lettersOf(region.name));
  const letters = lettersOf(clean);
  let best: Region | null = null;
  let bestDist = threshold + 1;
  for (let index = 0; index < REGIONS.length; index++) {
    // A difference in length costs that many edits, and each kind of letter one of the two has and the other
    // lacks costs at least one.
    const longer = clean.length - regionLengths[index];
    if (longer >= bestDist || -longer >= bestDist) continue;
    const theirs = regionLetters[index];
    if (kinds(letters & ~theirs) >= bestDist || kinds(theirs & ~letters) >= bestDist) continue;
    const dist = editDistance(clean, REGIONS[index].name, bestDist - 1);
    if (dist < bestDist) {
      best = REGIONS[index];
      bestDist = dist;
    }
  }

  return best ? { abbr: best.abbr, country: best.country } : null;
}

export { normalizeRegion };
