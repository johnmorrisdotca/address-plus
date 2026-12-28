import { familyBlockOf, familyReadmeBlock } from "@johnmorrisdotca/kazoku-ui/family-readme";
import { NOTICE } from "./page-frame.ts";
import { FAMILY, FAMILY_GROUPS, familyFooter } from "@johnmorrisdotca/kazoku-ui/family-template";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
describe("the shared family list", () => {
  it("lists every member once, grouped and alphabetical", () => {
    expect(FAMILY_GROUPS.flatMap((group) => group.members)).toEqual(FAMILY.map((one) => one.id));
    expect(new Set(FAMILY.map((one) => one.id)).size).toBe(FAMILY.length);
    for (const group of FAMILY_GROUPS) expect(group.members).toEqual([...group.members].sort());
    expect(familyFooter({ id: "address-plus", creditsHref: NOTICE })).toContain('href="https://spxis.github.io/rest-in-pieces/"');
    expect(familyFooter({ id: "address-plus", creditsHref: NOTICE }).match(/aria-current="page"/g)).toHaveLength(1);
  });
  it("keeps the README list generated from the shared template", () => {
    expect(familyBlockOf(readFileSync("README.md", "utf8"))).toBe(familyReadmeBlock("address-plus"));
  });
});
