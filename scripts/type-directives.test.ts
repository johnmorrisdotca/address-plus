import { globSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";

test("TypeScript checks every file and expected errors say why", () => {
  const files = globSync(["src/**/*.{ts,js}", "scripts/**/*.{ts,mjs}", "e2e/**/*.{ts,mjs}", "./*.ts"], {
    exclude: ["**/*.data.ts"],
  });
  const problems: string[] = [];
  for (const file of files) {
    const lines = readFileSync(file, "utf8").split(/\r?\n/);
    for (const [index, line] of lines.entries()) {
      const directive = /^\s*(?:\/\/\/?|\/\*+|\*)\s*@ts-(nocheck|expect-error)\b(.*)$/.exec(line);
      if (!directive) continue;
      const [, name, explanation] = directive;
      if (name === "nocheck" || explanation.replace(/\*\/$/, "").replace(/^\s*:?\s*/, "").trim().length < 3) {
        problems.push(`${file}:${index + 1}: @ts-${name}`);
      }
    }
  }

  expect(problems).toEqual([]);
});
