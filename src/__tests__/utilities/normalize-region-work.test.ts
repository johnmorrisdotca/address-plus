import { beforeEach, describe, expect, it, vi } from "vitest";

import { REGIONS } from "../../constants/regions";
import { editDistance } from "../../utils/edit-distance";
import { normalizeRegion } from "../../utils/normalize-region";

// The real function, counted: how many names a lookup compares letter by letter says how much work it does,
// whatever the machine.
vi.mock("../../utils/edit-distance", async (original) => {
  const real = await original<typeof import("../../utils/edit-distance")>();
  return { editDistance: vi.fn(real.editDistance) };
});

const compared = vi.mocked(editDistance);

describe("the work normalizeRegion does", () => {
  beforeEach(() => {
    compared.mockClear();
  });

  it("compares nothing for a code or a name spelt right", () => {
    expect(normalizeRegion("CA")).toEqual({ abbr: "CA", country: "US" });
    expect(normalizeRegion("British Columbia")).toEqual({ abbr: "BC", country: "CA" });
    expect(compared).not.toHaveBeenCalled();
  });

  it.each([
    ["Calfornia", "CA"],
    ["Massachusets", "MA"],
    ["Pensylvania", "PA"],
    ["Britsh Columbia", "BC"],
    ["Saskatchewn", "SK"],
    ["Texs", "TX"],
  ])("compares %s with a handful of the names, not all of them", (input, abbr) => {
    expect(normalizeRegion(input)?.abbr).toBe(abbr);
    expect(compared.mock.calls.length).toBeGreaterThan(0);
    expect(compared.mock.calls.length).toBeLessThan(REGIONS.length / 10);
  });

  it("compares a word that is no region with a handful of the names", () => {
    expect(normalizeRegion("Springfeld")).toBeNull();
    expect(compared.mock.calls.length).toBeLessThan(REGIONS.length / 10);
  });
});
