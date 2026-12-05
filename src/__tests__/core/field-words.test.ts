import { describe, expect, it } from "vitest";

import { FIELD_WORDS } from "../../constants/field";

describe("the address field's words", () => {
  it("are in English, Japanese, French and German, each with every word English has and none empty", () => {
    expect(Object.keys(FIELD_WORDS)).toEqual(["en", "ja", "fr", "de"]);
    for (const words of Object.values(FIELD_WORDS)) {
      expect(Object.keys(words)).toEqual(Object.keys(FIELD_WORDS.en));
      for (const word of Object.values(words)) expect(word.trim()).not.toBe("");
    }
  });
});
