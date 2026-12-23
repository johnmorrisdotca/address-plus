import { describe, expect, it } from "vitest";

import { findPrefecture } from "../../constants/jp/index";
import { REGIONS } from "../../constants/regions";
import { UTILITY_PATTERNS } from "../../patterns/parser-patterns";
import { editDistance } from "../../utils/edit-distance";
import { normalizeRegion } from "../../utils/normalize-region";

// The textbook table, every cell filled in: slow and plainly right, so it is what the fast one is held to.
function fullTable(first: string, second: string): number {
  const table: number[][] = [];
  for (let line = 0; line <= second.length; line++) table[line] = [line];
  for (let column = 0; column <= first.length; column++) table[0][column] = column;
  for (let line = 1; line <= second.length; line++) {
    for (let column = 1; column <= first.length; column++) {
      table[line][column] =
        second.charAt(line - 1) === first.charAt(column - 1)
          ? table[line - 1][column - 1]
          : Math.min(table[line - 1][column - 1], table[line][column - 1], table[line - 1][column]) + 1;
    }
  }
  return table[second.length][first.length];
}

// normalizeRegion as it was before it learnt to give up early: every name compared in full, the closest kept.
function fullSearch(input: string): { abbr: string; country: "CA" | "US" } | null {
  const clean = input.trim().replace(UTILITY_PATTERNS.REMOVE_PERIODS, "").toLowerCase();
  if (clean === "") return null;
  const exact =
    REGIONS.find((region) => region.abbr.toLowerCase() === clean) ??
    REGIONS.find((region) => region.name.toLowerCase() === clean);
  if (exact) return { abbr: exact.abbr, country: exact.country };
  if (findPrefecture(clean)) return null;
  let best: { abbr: string; country: "CA" | "US"; dist: number } | null = null;
  for (const region of REGIONS) {
    const dist = fullTable(clean, region.name.toLowerCase());
    if (!best || dist < best.dist) best = { abbr: region.abbr, country: region.country, dist };
  }
  const threshold = clean.length <= 5 ? 1 : Math.max(1, Math.floor(clean.length / 4));
  return best && best.dist <= threshold ? { abbr: best.abbr, country: best.country } : null;
}

// The textbook table is slow, more so on a busy machine with coverage on, so the tests that lean on it get room.
const ROOM = 30_000;

// The same misspellings on every run.
function misspellings(perName: number, mostEdits: number): string[] {
  let seed = 20261223;
  const next = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const letters = "abcdefghijklmnopqrstuvwxyz -'éèîô.";
  const out: string[] = [];
  for (const region of REGIONS) {
    for (let count = 0; count < perName; count++) {
      let text = region.name;
      for (let edit = 0; edit <= count % mostEdits; edit++) {
        const at = Math.floor(next() * (text.length + 1));
        const letter = letters[Math.floor(next() * letters.length)];
        const kind = next();
        if (kind < 0.34 && text.length > 1) text = text.slice(0, at) + text.slice(at + 1);
        else if (kind < 0.67) text = text.slice(0, at) + letter + text.slice(at);
        else text = text.slice(0, at) + letter + text.slice(at + 1);
      }
      out.push(count % 7 === 0 ? text.toUpperCase() : text);
    }
  }
  return out;
}

describe("editDistance", () => {
  it.each([
    ["", "", 0],
    ["", "abc", 3],
    ["abc", "", 3],
    ["same", "same", 0],
    ["kitten", "sitting", 3],
    ["saturday", "sunday", 3],
    ["flaw", "lawn", 2],
    ["california", "calfornia", 1],
    ["quebec", "québec", 1],
    ["new york", "new yrok", 2],
    ["abc", "xyz", 3],
    ["a", "b", 1],
    ["ab", "ba", 2],
  ])("%j to %j is %i", (first, second, distance) => {
    expect(editDistance(first, second)).toBe(distance);
    expect(editDistance(second, first)).toBe(distance);
  });

  it("agrees with the textbook table for every misspelling against every region name", () => {
    const wrong: string[] = [];
    for (const text of misspellings(3, 5)) {
      for (const region of REGIONS) {
        const want = fullTable(text, region.name);
        if (editDistance(text, region.name) !== want) wrong.push(`${text} / ${region.name}`);
      }
    }
    expect(wrong).toEqual([]);
  }, ROOM);

  it("with a limit, gives the distance up to the limit and limit + 1 beyond it", () => {
    const wrong: string[] = [];
    for (const text of misspellings(2, 5)) {
      for (const region of REGIONS) {
        const full = fullTable(text, region.name);
        for (const limit of [0, 1, 2, 3, 5, 8, 40]) {
          const want = full <= limit ? full : limit + 1;
          if (editDistance(text, region.name, limit) !== want) wrong.push(`${text} / ${region.name} / ${limit}`);
        }
      }
    }
    expect(wrong).toEqual([]);
  }, ROOM);

  it("is right for text longer than the row it keeps, and for short text after it", () => {
    const long = "north west ".repeat(40);
    const other = `${long.slice(0, 200)}x${long.slice(201, 400)}yz`;
    expect(editDistance(long, other)).toBe(fullTable(long, other));
    expect(editDistance(long, other, 3)).toBe(4);
    expect(editDistance("kitten", "sitting")).toBe(3);
  });
});

describe("normalizeRegion, held to a full search of the list", () => {
  it("has every region name in lower case, which the fuzzy step relies on", () => {
    expect(REGIONS.filter((region) => region.name !== region.name.toLowerCase())).toEqual([]);
  });

  it("gives the same answer for every code, name and misspelling", () => {
    const inputs = misspellings(6, 6);
    for (const region of REGIONS) {
      inputs.push(region.abbr, region.abbr.toLowerCase(), region.name, region.name.toUpperCase(), ` ${region.name}. `);
    }
    inputs.push("", " ", "..", "a", "zz", "osaka", "kyoto", "tokyo", "springfield", "東京都", "N.Y.", "d.c.", "calif");
    const wrong: string[] = [];
    let matched = 0;
    for (const input of inputs) {
      const want = fullSearch(input);
      const got = normalizeRegion(input);
      if (JSON.stringify(got) !== JSON.stringify(want)) wrong.push(input);
      if (got) matched++;
    }
    expect(wrong).toEqual([]);
    // The misspellings must be of both kinds, or the comparison proves little.
    expect(matched).toBeGreaterThan(inputs.length / 4);
    expect(inputs.length - matched).toBeGreaterThan(inputs.length / 4);
  }, ROOM);

  it("answers a misspelt name at least ten times faster than the full search does", () => {
    const inputs = misspellings(1, 1);
    const microseconds = (find: (input: string) => unknown) => {
      for (let warm = 0; warm < 3; warm++) for (const input of inputs) find(input);
      const rounds: number[] = [];
      for (let round = 0; round < 5; round++) {
        const started = performance.now();
        for (const input of inputs) find(input);
        rounds.push(((performance.now() - started) * 1000) / inputs.length);
      }
      return rounds.sort((one, other) => one - other)[2];
    };
    // Measured at about 30 times on the machine this was written on; ten leaves room for a busy one.
    expect(microseconds(fullSearch) / microseconds(normalizeRegion)).toBeGreaterThan(10);
  }, ROOM);
});
