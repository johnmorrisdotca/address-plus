/**
 * Proves the built package works the way a user gets it: `pnpm test:package` (after `pnpm build`).
 *
 * It packs the package, installs the tarball into a temporary project, and checks that
 *   - require() and import of the main entry both work and expose parseLocation;
 *   - the ./jp, ./au, ./gb, ./fr, ./de, ./nl, ./es, ./it and ./nz entries work from both and expose their parsers;
 *   - the types of every entry resolve under the Node16 and bundler module resolutions;
 *   - the ./jp bundle, and every chunk it loads, carries none of the US street-type tables, so a Japan-only user does
 *     not ship them; and every country bundle (./au, ./gb, ./fr, ./de, ./nl, ./es, ./it, ./nz) carries none of the US, Canadian or Japanese tables, nor each other's.
 *
 * It prints what it proved and exits non-zero on the first failure.
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const PACKAGE_NAME = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).name;
// A word only the US street-type tables carry; the Japan entry has no use for it.
const US_ONLY_WORD = "boulevard";
// Words only one table carries: the US street types, the US and Canadian sub-regions, Japan's municipalities,
// Australia's street types, Britain's postcode areas, France's departments and Germany's Länder. A country entry must carry none but its own.
const TABLE_WORDS = {
  us: "trafficway",
  subRegions: "burnaby",
  japan: "千代田区",
  australia: "Anchorage",
  britain: "Galashiels",
  france: "Haute-Garonne",
  germany: "Mecklenburg-Vorpommern",
  netherlands: "antwoordnummer",
  spain: "Pontevedra",
  italy: "Campobasso",
  newZealand: "Manawatu-Wanganui",
  india: "Chhattīsgarh",
  korea: "Gyeongsangbuk-do",
  brazil: "Pernambuco",
};
const COUNTRY_WORDS = {
  au: TABLE_WORDS.australia,
  gb: TABLE_WORDS.britain,
  fr: TABLE_WORDS.france,
  de: TABLE_WORDS.germany,
  nl: TABLE_WORDS.netherlands,
  es: TABLE_WORDS.spain,
  it: TABLE_WORDS.italy,
  nz: TABLE_WORDS.newZealand,
  in: TABLE_WORDS.india,
  kr: TABLE_WORDS.korea,
  br: TABLE_WORDS.brazil,
};
// Every country entry carries none of the US, Canadian or Japanese tables, nor any other country's.
const FORBIDDEN = Object.fromEntries(
  Object.keys(COUNTRY_WORDS).map((country) => [
    country,
    [
      TABLE_WORDS.us,
      TABLE_WORDS.subRegions,
      TABLE_WORDS.japan,
      ...Object.entries(COUNTRY_WORDS)
        .filter(([other]) => other !== country)
        .map(([, word]) => word),
    ],
  ]),
);

const proved: string[] = [];

function fail(message: string): never {
  console.error(`test:package FAILED: ${message}`);
  process.exitCode = 1;
  throw new Error(message);
}

function run(command: string, args: string[], cwd: string) {
  try {
    return execFileSync(command, args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
  } catch (error) {
    const { stdout, stderr } = error as { stdout?: string; stderr?: string };
    const output = `${stdout ?? ""}${stderr ?? ""}`.trim();
    return fail(`${command} ${args.join(" ")}\n${output}`);
  }
}

function prove(claim: string) {
  proved.push(claim);
  console.log(`  ok  ${claim}`);
}

// The relative files a built module loads: static imports, re-exports and require() calls.
function localImports(source: string) {
  const found = new Set<string>();
  const pattern = /(?:from\s*|import\s*|require\()\s*["'](\.{1,2}\/[^"']+)["']/g;
  for (const match of source.matchAll(pattern)) found.add(match[1]);
  return [...found];
}

// Every file reachable from an entry through relative imports.
function reachableFiles(entry: string) {
  const seen = new Set<string>();
  const queue = [entry];
  while (queue.length > 0) {
    const file = queue.pop()!;
    if (seen.has(file)) continue;
    seen.add(file);
    for (const target of localImports(readFileSync(file, "utf8"))) queue.push(resolve(dirname(file), target));
  }
  return [...seen];
}

function checkEntry(project: string, entry: string, exportName: string) {
  const specifier = entry === "." ? PACKAGE_NAME : `${PACKAGE_NAME}/${entry.slice(2)}`;
  const esm = run(
    "node",
    [
      "--input-type=module",
      "-e",
      `const m = await import(${JSON.stringify(specifier)}); console.log(typeof m.${exportName});`,
    ],
    project,
  );
  if (esm !== "function") fail(`import("${specifier}") does not expose ${exportName} (got ${esm})`);
  prove(`import("${specifier}") exposes ${exportName}`);

  const cjs = run("node", ["-e", `console.log(typeof require(${JSON.stringify(specifier)}).${exportName});`], project);
  if (cjs !== "function") fail(`require("${specifier}") does not expose ${exportName} (got ${cjs})`);
  prove(`require("${specifier}") exposes ${exportName}`);
}

function checkTypes(project: string) {
  writeFileSync(
    join(project, "types.ts"),
    [
      `import { parseLocation, type ParsedAddress } from "${PACKAGE_NAME}";`,
      `import { parseJapaneseAddress } from "${PACKAGE_NAME}/jp";`,
      `import { australia, parseAustralianAddress } from "${PACKAGE_NAME}/au";`,
      `import { parseUKAddress, unitedKingdom } from "${PACKAGE_NAME}/gb";`,
      `import { france, parseFrenchAddress } from "${PACKAGE_NAME}/fr";`,
      `import { germany, parseGermanAddress } from "${PACKAGE_NAME}/de";`,
      `import { netherlands, parseDutchAddress } from "${PACKAGE_NAME}/nl";`,
      `import { parseSpanishAddress, spain } from "${PACKAGE_NAME}/es";`,
      `import { italy, parseItalianAddress } from "${PACKAGE_NAME}/it";`,
      `import { newZealand, parseNewZealandAddress } from "${PACKAGE_NAME}/nz";`,
      `import { india, parseIndianAddress } from "${PACKAGE_NAME}/in";`,
      `import { parseKoreanAddress, southKorea } from "${PACKAGE_NAME}/kr";`,
      `import { brazil, parseBrazilianAddress } from "${PACKAGE_NAME}/br";`,
      `import { AddressField, defineField, type AddressFieldOptions } from "${PACKAGE_NAME}/element";`,
      "const fieldOptions: AddressFieldOptions = { parse: { strict: true } };",
      "console.log(typeof AddressField, typeof defineField, fieldOptions.parse?.strict);",
      "",
      "const us: ParsedAddress | null = parseLocation('1600 Pennsylvania Avenue NW, Washington, DC 20500');",
      "const jp = parseJapaneseAddress('東京都千代田区千代田1-1');",
      "const au: ParsedAddress | null = parseAustralianAddress('3/12 Smith St, Parramatta NSW 2150');",
      "const gb: ParsedAddress | null = parseUKAddress('10 Downing Street, London SW1A 2AA');",
      "const fr: ParsedAddress | null = parseFrenchAddress('12 rue de la Paix, 75002 Paris');",
      "const de: ParsedAddress | null = parseGermanAddress('Hauptstraße 12, 10115 Berlin');",
      "const nl: ParsedAddress | null = parseDutchAddress('Keizersgracht 123, 1015 CJ Amsterdam');",
      "const es: ParsedAddress | null = parseSpanishAddress('Calle de Alcalá 42, 28014 Madrid');",
      "const it: ParsedAddress | null = parseItalianAddress('Via del Corso 1, 00186 Roma');",
      "const nz: ParsedAddress | null = parseNewZealandAddress('1 Queen Street, Auckland 1010');",
      "const inn: ParsedAddress | null = parseIndianAddress('12 MG Road, Bengaluru 560038');",
      "const kr: ParsedAddress | null = parseKoreanAddress('110 Sejong-daero, Jung-gu, Seoul 04524');",
      "const br: ParsedAddress | null = parseBrazilianAddress('Avenida Paulista, 1578, São Paulo - SP, 01310-200');",
      "const either = parseLocation('10 Downing Street, London SW1A 2AA', { countries: [australia, brazil, france, germany, india, italy, netherlands, newZealand, southKorea, spain, unitedKingdom] });",
      "console.log(us, jp, au, gb, fr, de, nl, es, it, nz, inn, kr, br, either?.country);",
      "",
    ].join("\n"),
  );
  const tsc = join(root, "node_modules", "typescript", "bin", "tsc");
  for (const resolution of ["node16", "bundler"]) {
    const options = resolution === "node16" ? ["--module", "node16"] : ["--module", "esnext"];
    run(
      "node",
      [
        tsc,
        "--noEmit",
        "--strict",
        "--skipLibCheck",
        "--target",
        "es2022",
        ...options,
        "--moduleResolution",
        resolution,
        "types.ts",
      ],
      project,
    );
    prove(`types of every entry point resolve with moduleResolution ${resolution}`);
  }
}

function checkJpBundle(installed: string) {
  for (const file of ["dist/jp/index.js", "dist/jp/index.cjs"]) {
    const entry = join(installed, file);
    if (!existsSync(entry)) fail(`${file} is missing from the packed package`);
    const files = reachableFiles(entry);
    for (const reached of files) {
      if (readFileSync(reached, "utf8").toLowerCase().includes(US_ONLY_WORD)) {
        fail(
          `${file} carries the US street-type tables: "${US_ONLY_WORD}" appears in ${reached.slice(installed.length + 1)}`,
        );
      }
    }
    prove(`${file} and the ${files.length - 1} file(s) it loads carry no US street-type tables`);
  }
}

function checkCountryBundles(installed: string) {
  for (const [country, words] of Object.entries(FORBIDDEN)) {
    for (const file of [`dist/${country}/index.js`, `dist/${country}/index.cjs`]) {
      const entry = join(installed, file);
      if (!existsSync(entry)) fail(`${file} is missing from the packed package`);
      const files = reachableFiles(entry);
      for (const reached of files) {
        const text = readFileSync(reached, "utf8");
        const found = words.find((word) => text.includes(word));
        if (found)
          fail(`${file} carries another country's table: "${found}" appears in ${reached.slice(installed.length + 1)}`);
      }
      prove(`${file} and the ${files.length - 1} file(s) it loads carry no other country's tables`);
    }
  }
}

// Code built into the package is code it ships, and another author's code must travel with that author's licence
// notice. So the package installs nothing, and the only outside modules its source maps name are the family's own.
function checkOwnCode(installed: string) {
  const manifest = JSON.parse(readFileSync(join(installed, "package.json"), "utf8")) as {
    dependencies?: Record<string, string>;
  };
  const dependencies = Object.keys(manifest.dependencies ?? {});
  if (dependencies.length > 0) fail(`the packed package has runtime dependencies: ${dependencies.join(", ")}`);
  prove("the packed package has no runtime dependencies");

  const dist = join(installed, "dist");
  const maps = readdirSync(dist, { recursive: true, encoding: "utf8" }).filter((file) => file.endsWith(".map"));
  if (maps.length === 0) fail("the packed package has no source maps to read what was built in from");
  for (const file of maps) {
    const { sources } = JSON.parse(readFileSync(join(dist, file), "utf8")) as { sources: string[] };
    const outside = sources.find(
      (source) => source.includes("node_modules/") && !source.includes("/node_modules/@johnmorrisdotca/"),
    );
    if (outside) fail(`dist/${file} has another author's code built in: ${outside}`);
  }
  prove(`the ${maps.length} built files carry no code from outside the family's own packages`);
}

function main() {
  for (const file of [
    "dist/index.js",
    "dist/index.cjs",
    "dist/index.d.ts",
    "dist/jp/index.js",
    "dist/jp/index.cjs",
    "dist/jp/index.d.ts",
    "dist/au/index.js",
    "dist/au/index.cjs",
    "dist/au/index.d.ts",
    "dist/gb/index.js",
    "dist/gb/index.cjs",
    "dist/gb/index.d.ts",
    "dist/fr/index.js",
    "dist/fr/index.cjs",
    "dist/fr/index.d.ts",
    "dist/de/index.js",
    "dist/de/index.cjs",
    "dist/de/index.d.ts",
    ...["nl", "es", "it", "nz", "in", "kr", "br"].flatMap((entry) => [
      `dist/${entry}/index.js`,
      `dist/${entry}/index.cjs`,
      `dist/${entry}/index.d.ts`,
    ]),
  ]) {
    if (!existsSync(join(root, file))) fail(`${file} does not exist; run pnpm build first`);
  }

  const scratch = mkdtempSync(join(tmpdir(), "address-plus-package-"));
  try {
    const packs = join(scratch, "packs");
    const project = join(scratch, "project");
    mkdirSync(packs);
    mkdirSync(project);

    console.log("Packing and installing the package in a temporary project");
    run("pnpm", ["pack", "--pack-destination", packs], root);
    const tarball = readdirSync(packs).find((name) => name.endsWith(".tgz"));
    if (!tarball) return fail("pnpm pack produced no tarball");
    writeFileSync(
      join(project, "package.json"),
      JSON.stringify({ name: "check-package", private: true, type: "module" }),
    );
    run("pnpm", ["add", "--ignore-scripts", join(packs, tarball)], project);
    prove(`the packed ${tarball} installs`);

    checkEntry(project, ".", "parseLocation");
    checkEntry(project, "./jp", "parseJapaneseAddress");
    checkEntry(project, "./au", "parseAustralianAddress");
    checkEntry(project, "./gb", "parseUKAddress");
    checkEntry(project, "./fr", "parseFrenchAddress");
    checkEntry(project, "./de", "parseGermanAddress");
    checkEntry(project, "./nl", "parseDutchAddress");
    checkEntry(project, "./es", "parseSpanishAddress");
    checkEntry(project, "./it", "parseItalianAddress");
    checkEntry(project, "./nz", "parseNewZealandAddress");
    checkEntry(project, "./in", "parseIndianAddress");
    checkEntry(project, "./kr", "parseKoreanAddress");
    checkEntry(project, "./br", "parseBrazilianAddress");
    checkEntry(project, "./element", "defineField");
    checkEntry(project, "./element/define", "defineField");
    checkTypes(project);
    checkJpBundle(join(project, "node_modules", ...PACKAGE_NAME.split("/")));
    checkCountryBundles(join(project, "node_modules", ...PACKAGE_NAME.split("/")));
    checkOwnCode(join(project, "node_modules", ...PACKAGE_NAME.split("/")));
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }

  console.log(`\ntest:package passed: ${proved.length} things proved about the packed package.`);
}

try {
  main();
} catch {
  // fail() has already printed the reason and set the exit code.
}
