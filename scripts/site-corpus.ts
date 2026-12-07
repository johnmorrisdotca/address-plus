import { readdirSync, readFileSync } from "node:fs";

import type { CorpusFile } from "../src/__tests__/corpus/corpus-support.ts";

// The corpus, for the page's corpus browser: every case with what it is checked on, and nothing else (no sources or
// descriptions), fetched by the page only when asked for.
// A case of a country module's folder carries the hint its suite reads it with; the page adds the modules.
const HINTS: Record<string, string> = {
  au: "AU",
  de: "DE",
  es: "ES",
  fr: "FR",
  gb: "GB",
  it: "IT",
  nl: "NL",
  nz: "NZ",
  in: "IN",
  kr: "KR",
  br: "BR",
};
export function siteCorpus() {
  return ["us", "canada", "japan", "au", "fr", "de", "gb", "nl", "es", "it", "nz", "in", "kr", "br"].flatMap(
    (country) =>
      readdirSync(`test-data/corpus/${country}`)
        .filter((file) => file.endsWith(".json") && file !== "parity.json")
        .sort()
        .flatMap((file) => {
          const data = JSON.parse(readFileSync(`test-data/corpus/${country}/${file}`, "utf8")) as CorpusFile;
          return Object.entries(data.tests).flatMap(([group, cases]) =>
            cases.map((one) => ({
              country,
              file: file.replace(/\.json$/, ""),
              group,
              name: one.name,
              input: one.input,
              expected: one.expected,
              ...(one.options || HINTS[country]
                ? { options: { ...(HINTS[country] ? { country: HINTS[country] } : {}), ...one.options } }
                : {}),
              ...(one.partial ? { partial: true } : {}),
              ...(one.ignoreCase ? { ignoreCase: one.ignoreCase } : {}),
              ...(one.todo ? { todo: true, todoNote: one.todoNote } : {}),
            })),
          );
        }),
  );
}
