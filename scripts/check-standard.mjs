// check-standard.mjs: checks that a package has every item of the family's must-have list. Every package repository has the same file (scripts/check-standard.mjs), copied unchanged
// from kazoku-ui's templates/; do not edit the copy. It only reads files, so it is fast and runs in `pnpm test` and in CI.
//
//   node scripts/check-standard.mjs            print what is missing and exit 1, or print "ok" and exit 0
//
// The list is in spx-stats docs/package-work.md, "The must-have list": a package needs every item before its first release. If an item does not apply to a package,
// give the reason in package.json, where a reviewer can read it:
//
//   "family": { "notApplicable": { "angular": "a data package with no element", "embed": "no view to frame" } }
//
// The items: demo, family-version, family-header, family-tabs, family-footer, family-buttons, readme-family, pages, homepage, embed, embed-panel, page-frame, language-picker, family-files, docs-site, ja-guides, usage-tested, usage-in-ci, data-door, software-gl, playwright-image, pnpm-version, release-cooldown, and the README's (or a guide's) usage for script-tag,
// esm, bundlers, react, vue, svelte, angular, iframe and typescript.
import console from "node:console";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

/** The day this file was last changed. A test in each repository records the file's hash. */
export const STANDARD_VERSION = "2026-12-28";

const OWNER = "johnmorrisdotca";

/**
 * The SHA-256 of kazoku-ui's templates/data-door.ts, with line ends as "\n". If a package has src/data-door.ts, it must be exactly that file. A kazoku-ui test compares this
 * value with the template. When the template changes, change this value too, and then update both files in every package.
 */
export const DATA_DOOR_SHA256 = "5a8ac56005ef4f5c2800429c2d724a7749bcf930186bc94bc1dd42b780f44a1f";

/** The oldest pnpm allowed in "packageManager": the version in the family's template (older versions have published security advisories). */
export const MIN_PNPM = "10.34.10";
const MIN_KAZOKU = 2;

/** The days a new release waits before pnpm installs it (minimumReleaseAge is in minutes: 7 days). */
export const MIN_RELEASE_AGE = 10080;

/** The usage examples that the README or a guide must have, each with the text to search for. */
export const USAGE = {
  "script-tag": { label: "a plain HTML page with a script tag from a CDN (jsDelivr or unpkg)", find: /jsdelivr|unpkg/i },
  esm: { label: "an ES module import", find: /\bimport\b[^\n]*\bfrom\b\s*["']@johnmorrisdotca\//i },
  bundlers: { label: "a bundler (Vite or webpack)", find: /\b(vite|webpack)\b/i },
  react: { label: "React", find: /\breact\b/i },
  vue: { label: "Vue", find: /\bvue\b/i },
  svelte: { label: "Svelte", find: /\bsvelte\b/i },
  angular: { label: "Angular", find: /\bangular\b/i },
  iframe: { label: "an iframe of the embed page", find: /<iframe\b/i },
  typescript: { label: "TypeScript types", find: /\btypescript\b/i },
};

/** Every item of the list: its id and what it requires. */
export const ITEMS = {
  demo: "a demo page, demo/index.html",
  "family-version": `@johnmorrisdotca/kazoku-ui ${MIN_KAZOKU}.0 or later, so that the header, the tabs, the footer and the buttons are the ones every site has`,
  "family-header": "the front page's header is kazoku-ui's familyHeader, not one of its own",
  "family-tabs": "the front page is in its kind's tabs, written by kazoku-ui's withFamilyTabs or familyTabs, which stop the build when a tab has nothing in it",
  "family-footer": "the demo page has the family footer: kazoku-ui's familyFooter, or the page frame's <kazoku-page-footer>",
  "family-buttons": "the demo's buttons are kazoku-ui's (.fam-button, .fam-chip, .fam-seg, .fam-tabs or its elements): no CSS in demo/ gives a button its own background or border. A button that is part of the drawing or the game (a card, a tile, a key) goes in package.json's family.ownButtons, as { \"the selector\": \"what it is\" }",
  "readme-family": "the README lists the family between the family:start and family:end comments, written by kazoku-family-readme",
  pages: "a GitHub Pages workflow, .github/workflows/pages.yml, that deploys it",
  homepage: `package.json's homepage is the demo (https://${OWNER}.github.io/<package>/) and the README links to it`,
  embed: "an embed page, demo/embed.html (or demo/embed/index.html)",
  "embed-panel": "the demo's \"Put it in your page\" is kazoku-ui's <kazoku-embed-panel> (a package without a visual part shows only the code tabs)",
  "page-frame": "every demo page, except embed and test pages and a front page in tabs (its header and footer say it), has a <title>, kazoku-ui's <kazoku-page-header> (what the page is, a link home, the printable sheets) and <kazoku-page-credits>; an embed page has the credit line",
  "language-picker": "no demo page has the language picker's row of buttons (inline) in its header; the header shows the globe and the current language code",
  "family-files": "the family's files from kazoku-ui 1.2 or later (@johnmorrisdotca/kazoku-ui/family-template, family-readme and family.css, with no copies in the repository), and this package in the list; or, with an older version, unedited copies: scripts/family-template.mjs (with the kazoku-ui language picker and theme switch in the header), scripts/family-readme.mjs and demo/family.css",
  "docs-site": "a documentation site: kazoku-ui's docs-site (the kazoku-docs-site command; or, with an older version, scripts/docs-site.mjs), docs/site.json and at least one guide in docs/guides/",
  "ja-guides": "a Japanese version of every guide in docs/guides/ja/, with one language per page",
  "usage-tested": "a test that runs every example: a test:usage script in package.json and an examples/ folder",
  "usage-in-ci": "CI runs that test (.github/workflows/ci.yml contains test:usage)",
  "data-door": "src/data-door.ts, if the package has one, is an unchanged copy of kazoku-ui's templates/data-door.ts",
  "software-gl": "every Playwright config and e2e file that starts Chromium with software rendering (contains swiftshader) uses kazoku-ui's SOFTWARE_GL_ARGS (@johnmorrisdotca/kazoku-ui/testing), not a copy of the four older arguments: without --disable-gpu-rasterization, the browser's first frames can take seconds",
  "playwright-image": "every workflow that runs in Microsoft's Playwright image (mcr.microsoft.com/playwright:vX.Y.Z) uses the version of @playwright/test in the lockfile, because the image has the browsers of that version only",
  "pnpm-version": `package.json's packageManager is pnpm ${MIN_PNPM} or later`,
  "release-cooldown": "pnpm-workspace.yaml sets minimumReleaseAge to 10080 or more (seven days in minutes) and strictDepBuilds: true",
  ...Object.fromEntries(Object.entries(USAGE).map(([id, one]) => [id, `the README or a guide has an example of ${one.label}`])),
};

const read = (path) => readFileSync(path, "utf8").replace(/\r\n/g, "\n");
const at = (root, ...parts) => join(root, ...parts);

/** A selector that ends in a button: the element, or a class named for one. */
const BUTTON = /(?:^|[\s>+~(,])button(?![\w-])[^\s>+~]*$|\.(?:btn|button|pill|chip)(?![\w-])[^\s>+~]*$|\[role="?button"?\][^\s>+~]*$/;
/** A background or a border that draws something. */
const DRAWN = /(?:^|;)\s*(?:background(?:-color)?|border(?:-color)?)\s*:\s*(?!(?:none|0|transparent|inherit|initial|unset)\s*(?:!important\s*)?(?:;|$))\S/;

/** The selectors in demo/ that give a button a look of their own: [{ file, selector }]. */
export function ownButtons(root = ".") {
  const demo = at(root, "demo");
  if (!existsSync(demo)) return [];
  return readdirSync(demo, { recursive: true, withFileTypes: true })
    .filter((one) => one.isFile() && /\.(?:css|html)$/.test(one.name) && one.name !== "family.css")
    .flatMap((one) => {
      const text = read(join(one.parentPath, one.name));
      const css = (one.name.endsWith(".css") ? text : [...text.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map((style) => style[1]).join("\n")).replace(/\/\*[\s\S]*?\*\//g, "");
      return [...css.matchAll(/([^{};]+)\{([^{}]*)\}/g)]
        .filter((rule) => DRAWN.test(rule[2]))
        .flatMap((rule) => rule[1].split(/,(?![^(]*\))/))
        .map((selector) => selector.trim().replace(/\s+/g, " "))
        .filter((selector) => BUTTON.test(selector) && !/\.fam-/.test(selector))
        .map((selector) => ({ file: join(one.parentPath, one.name).slice(at(root).length + 1), selector }));
    });
}

/** The guides (English), as their files. */
const guidesOf = (root) => (existsSync(at(root, "docs", "guides")) ? readdirSync(at(root, "docs", "guides")).filter((name) => name.endsWith(".md")) : []);

/** A workflow's text without its comments. */
const withoutComments = (text) =>
  text
    .split("\n")
    .filter((line) => !/^\s*#/.test(line))
    .map((line) => line.replace(/\s+#.*$/, ""))
    .join("\n");

/**
 * Every @playwright/test in the lockfile: `where` is its importer or catalog, `raw` the text as written, and `version` the
 * version, or null if the text is not a version (link:, workspace:). Reads the specifier-and-version form (pnpm 6 and
 * later, and catalogs) and the older one-line form ('@playwright/test': 1.40.0).
 */
const playwrightPins = (lock) => {
  const lines = lock.split("\n");
  const pins = [];
  let where = ".";
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const heading = /^ {2}([^\s].*?):\s*$/.exec(line);
    if (heading) where = heading[1].replace(/^'|'$/g, "");
    const inline = /^\s+'?@playwright\/test'?:\s+(\S.*)$/.exec(line);
    if (inline) pins.push({ where, raw: inline[1].trim() });
    else if (/^\s+'?@playwright\/test'?:\s*$/.test(line)) {
      for (let next = index + 1; next < Math.min(lines.length, index + 4); next += 1) {
        const version = /^\s+version:\s+(\S+)/.exec(lines[next]);
        if (version) {
          pins.push({ where, raw: version[1] });
          break;
        }
      }
    }
  }
  return pins.map((pin) => ({ ...pin, version: /^'?([0-9]+\.[0-9]+\.[0-9]+)/.exec(pin.raw)?.[1] ?? null }));
};

/**
 * The items missing from the package in `root`: [{ item, say }], and the items that do not apply: [{ item, reason }].
 * @param {string} root
 */
export function standardOf(root = ".") {
  const pkg = JSON.parse(read(at(root, "package.json")));
  const id = String(pkg.name).replace(/^@[^/]+\//, "");
  const exempt = pkg.family?.notApplicable ?? {};
  const missing = [];
  const exempted = [];
  const need = (item, ok, say) => {
    if (ok) return;
    const reason = exempt[item];
    if (typeof reason === "string" && reason.trim().length >= 12) exempted.push({ item, reason: reason.trim() });
    else missing.push({ item, say: typeof reason === "string" ? `${say} (the reason in package.json's family.notApplicable is too short: explain why the item does not apply)` : say });
  };
  for (const item of Object.keys(exempt)) if (!(item in ITEMS)) missing.push({ item, say: `package.json's family.notApplicable has "${item}", which is not on the list (${Object.keys(ITEMS).join(", ")})` });

  need("demo", existsSync(at(root, "demo", "index.html")), "add demo/index.html, made with the family's header and footer");
  // The footer is in the page, as a tag or a build's placeholder, or a build or page script writes it. A copy of the family template only defines it.
  const index = at(root, "demo", "index.html");
  const writes = (names) => ["demo", "scripts"].map((dir) => at(root, dir)).some((dir) => existsSync(dir) && readdirSync(dir, { recursive: true, withFileTypes: true }).some((one) => one.isFile() && /\.(?:[cm]?[jt]sx?)$/.test(one.name) && !/^(family-template|check-standard)\.|\.(test|d)\./.test(one.name) && new RegExp(`(?<!function )\\b(${names})\\(`).test(read(join(one.parentPath ?? one.path, one.name)))));
  const inDemo = (pattern) => !existsSync(index) || pattern.test(read(index));
  const range = pkg.devDependencies?.[`@${OWNER}/kazoku-ui`] ?? pkg.dependencies?.[`@${OWNER}/kazoku-ui`] ?? "";
  need("family-version", Number(/\d+/.exec(range)?.[0] ?? 0) >= MIN_KAZOKU, `set "@${OWNER}/kazoku-ui": "^${MIN_KAZOKU}.0.0" in devDependencies (now ${range || "absent"})`);
  need("family-header", inDemo(/<!--\s*family:header\s*-->/) || writes("familyHeader"), "take the header of demo/index.html from familyHeader({ id }) (@johnmorrisdotca/kazoku-ui/family-template)");
  need("family-tabs", inDemo(/<!--\s*family:tabs\s*-->/) || writes("withFamilyTabs|familyTabs"), "put the content of demo/index.html between <!--family:tabs--> and <!--/family:tabs-->, one <!--tab:id--> line for each tab, and build it with withFamilyTabs");
  need("family-footer", !existsSync(index) || /<kazoku-page-footer\b|<!--\s*(family|frame):foot(er)?\s*-->/.test(read(index)) || writes("familyFooter|pageFooterHtml"), "put the family footer on demo/index.html: familyFooter({ id }) from @johnmorrisdotca/kazoku-ui/family-template, or the page frame's <kazoku-page-footer>");
  const kept = pkg.family?.ownButtons ?? {};
  const own = ownButtons(root);
  const strange = [...new Set(own.filter(({ selector }) => String(kept[selector] ?? "").trim().length < 4).map(({ file, selector }) => `${selector} (${file})`))];
  const gone = Object.keys(kept).filter((selector) => !own.some((one) => one.selector === selector));
  need("family-buttons", strange.length === 0 && gone.length === 0, [
    ...(strange.length ? [`use kazoku-ui's buttons in place of these, or say in package.json's family.ownButtons what each one is: ${strange.join("; ")}`] : []),
    ...(gone.length ? [`take these out of package.json's family.ownButtons, because no CSS in demo/ has them: ${gone.join("; ")}`] : []),
  ].join("; "));
  const pages = at(root, ".github", "workflows", "pages.yml");
  need("pages", existsSync(pages) && /deploy-pages/.test(read(pages)), "add .github/workflows/pages.yml (copy kazoku-ui's) and turn on GitHub Pages: gh api -X POST repos/" + OWNER + "/" + id + "/pages -f build_type=workflow");
  const readme = existsSync(at(root, "README.md")) ? read(at(root, "README.md")) : "";
  const home = `https://${OWNER}.github.io/${id}/`;
  need("readme-family", /<!-- family:start\b[^>]*-->\s*(?!<!-- family:end)\S[\s\S]*?<!-- family:end -->/.test(readme), "add a \"The family\" heading to the README with <!-- family:start --> and <!-- family:end --> under it, and run kazoku-family-readme");
  need("homepage", String(pkg.homepage ?? "").replace(/\/?$/, "/") === home && readme.includes(home), `set "homepage": "${home}" in package.json, link to it from the README, and set it on the repository: gh repo edit ${OWNER}/${id} --homepage ${home}`);
  need("embed", existsSync(at(root, "demo", "embed.html")) || existsSync(at(root, "demo", "embed", "index.html")), "add demo/embed.html: a page for use in an iframe, which shows what its URL parameters select");

  const pages_ = existsSync(at(root, "demo")) ? readdirSync(at(root, "demo")).filter((name) => name.endsWith(".html")) : [];
  need("embed-panel", pages_.some((name) => /<kazoku-embed-panel\b/.test(read(at(root, "demo", name)))), "add kazoku-ui's <kazoku-embed-panel> to the demo (import \"@johnmorrisdotca/kazoku-ui/embed-panel/define\"), with the package's own choices and code; see the kazoku-ui guide \"embed-panel\" and docs/embed-panel-survey.md");

  // Every page of the demo says what it is and credits its data (kazoku-ui's page-frame part). If a build makes the page, its source file can have the placeholders <!--frame:head-->, <!--frame:header-->
  // and <!--frame:credits--> (the family template's <!--family:head--> also counts for the head), which the build replaces with pageHeadHtml, pageHeaderHtml and pageCreditsHtml.
  const framed = pages_.filter((name) => !/(^|[-_.])(test|check)\./.test(name));
  const unframed = framed.flatMap((name) => {
    const html = read(at(root, "demo", name));
    const embed = /^embed(-3d|-page)?\.html$|-embed\.html$/.test(name);
    const lacks = [];
    if (!/<title>[^<]*\S[^<]*<\/title>|<!--(frame|family):head-->/.test(html)) lacks.push("a <title>");
    if (name === "index.html" && /<!--\s*family:tabs\s*-->/.test(html)) return lacks.length > 0 ? [`${name} (${lacks.join(", ")})`] : [];
    if (!embed && !/<kazoku-page-header\b|<!--frame:header-->/.test(html)) lacks.push("<kazoku-page-header>");
    if (!/<kazoku-page-credits\b|<!--frame:credits-->/.test(html)) lacks.push("<kazoku-page-credits>");
    return lacks.length > 0 ? [`${name} (${lacks.join(", ")})`] : [];
  });
  need("page-frame", unframed.length === 0, `add the page frame to every demo page (import "@johnmorrisdotca/kazoku-ui/page-frame/define"; see kazoku-ui's guide "page-frame"): ${unframed.join("; ")}`);

  const inRow = pages_.filter((name) => (read(at(root, "demo", name)).replace(/<!--[\s\S]*?-->/g, "").match(/<header\b[\s\S]*?<\/header>/g) ?? []).some((header) => /<kazoku-language-picker\b[^>]*\sinline(?=[\s=/>])/.test(header)));
  need("language-picker", inRow.length === 0, `remove "inline" from <kazoku-language-picker> in the header of ${inRow.join(", ")}: the header shows the globe and the current language code`);

  // Since kazoku-ui 1.2 the family's files are part of kazoku-ui, and the repository has no copies of them.
  const kazoku = pkg.dependencies?.["@johnmorrisdotca/kazoku-ui"] ?? pkg.devDependencies?.["@johnmorrisdotca/kazoku-ui"] ?? "";
  const [kazokuMajor, kazokuMinor] = (/(\d+)\.(\d+)/.exec(kazoku) ?? []).slice(1).map(Number);
  const onPart = kazokuMajor > 1 || (kazokuMajor === 1 && kazokuMinor >= 2);
  const template = existsSync(at(root, "scripts", "family-template.mjs")) ? read(at(root, "scripts", "family-template.mjs")) : "";
  const installed = at(root, "node_modules", "@johnmorrisdotca", "kazoku-ui", "dist", "family-template", "index.mjs");
  const copies = ["scripts/family-template.mjs", "scripts/family-readme.mjs", "demo/family.css"].filter((file) => existsSync(at(root, file)));
  const fromPart = onPart && copies.length === 0 && (!existsSync(installed) || read(installed).includes(`id: "${id}"`));
  need(
    "family-files",
    fromPart || (template !== "" && existsSync(at(root, "scripts", "family-readme.mjs")) && existsSync(at(root, "demo", "family.css")) && template.includes(`id: "${id}"`) && template.includes("<kazoku-language-picker") && template.includes("<kazoku-theme-switch")),
    `use the family's files from kazoku-ui 1.2 or later: depend on "@johnmorrisdotca/kazoku-ui": "^1.2.0", delete scripts/family-template.mjs, scripts/family-readme.mjs and demo/family.css, import @johnmorrisdotca/kazoku-ui/family-template, and make sure its list includes "${id}"`,
  );

  const guides = guidesOf(root);
  need("docs-site", (existsSync(at(root, "scripts", "docs-site.mjs")) || (onPart && Object.values(pkg.scripts ?? {}).some((line) => /\bkazoku-docs-site\b/.test(String(line))))) && existsSync(at(root, "docs", "site.json")) && guides.length > 0, "add the kazoku-docs-site command (kazoku-ui 1.2 or later), docs/site.json and the guides in docs/guides/ (see chikyu-earth)");
  const twins = guides.filter((name) => !existsSync(at(root, "docs", "guides", "ja", name)));
  need("ja-guides", guides.length > 0 && twins.length === 0, twins.length > 0 ? `add the Japanese versions of ${twins.join(", ")} in docs/guides/ja/` : "write the guides, each with a Japanese version in docs/guides/ja/");

  const scripts = pkg.scripts ?? {};
  need("usage-tested", typeof scripts["test:usage"] === "string" && existsSync(at(root, "examples")), 'add an examples/ folder and a "test:usage" script that runs every example (see chikyu-earth\'s scripts/check-usage.ts)');
  const ci = at(root, ".github", "workflows", "ci.yml");
  need("usage-in-ci", existsSync(ci) && /test:usage/.test(read(ci)), "run pnpm test:usage in .github/workflows/ci.yml");

  const door = at(root, "src", "data-door.ts");
  need("data-door", !existsSync(door) || createHash("sha256").update(read(door)).digest("hex") === DATA_DOOR_SHA256, "src/data-door.ts differs from kazoku-ui's templates/data-door.ts: copy the template again, unchanged");

  // With only the four older software-rendering arguments, the page itself is still drawn by the emulated GPU, and its first frames can take seconds.
  const sources = (dir) => (existsSync(dir) ? readdirSync(dir, { recursive: true, withFileTypes: true }).filter((one) => one.isFile() && /\.(?:[cm]?[jt]s)$/.test(one.name)).map((one) => join(one.parentPath ?? one.path, one.name)) : []);
  const drawing = [...readdirSync(root).filter((name) => /^playwright\.config\.[cm]?[jt]s$/.test(name)).map((name) => at(root, name)), ...sources(at(root, "e2e")), ...sources(at(root, "test", "e2e"))];
  const copies4 = drawing.filter((file) => {
    const text = read(file);
    return /enable-unsafe-swiftshader/.test(text) && !/disable-gpu-rasterization|kazoku-ui\/(?:dist\/)?testing/.test(text);
  });
  need("software-gl", copies4.length === 0, `use the software-rendering arguments from kazoku-ui: import { SOFTWARE_GL_ARGS } from "@johnmorrisdotca/kazoku-ui/testing" in ${copies4.map((file) => file.slice(root.length).replace(/^[\\/]/, "")).join(", ")} instead of listing them`);

  // Microsoft's Playwright image has the browsers of one version only. If the lockfile has another version of
  // @playwright/test, CI fails with "Executable doesn't exist" before a test runs. Only .github/workflows is read, without
  // its comments; a tag that is not a full version (${{ }}, latest, v1.64) is not checked.
  const pins = playwrightPins(existsSync(at(root, "pnpm-lock.yaml")) ? read(at(root, "pnpm-lock.yaml")) : "");
  const workflows = existsSync(at(root, ".github", "workflows")) ? readdirSync(at(root, ".github", "workflows")).filter((name) => /\.ya?ml$/.test(name)) : [];
  const images = workflows.flatMap((name) =>
    [...withoutComments(read(at(root, ".github", "workflows", name))).matchAll(/mcr\.microsoft\.com\/playwright:v([0-9]+\.[0-9]+\.[0-9]+)(-[a-z0-9]+)?/g)].map((match) => ({
      name,
      version: match[1],
      suffix: match[2] ?? "-noble",
    })),
  );
  const imageProblems = images.flatMap((image) => {
    if (pins.length === 0) return [`${image.name} runs in Microsoft's Playwright image (v${image.version}), but pnpm-lock.yaml names no @playwright/test: add it as a dev dependency, or run elsewhere`];
    return pins.flatMap((pin) => {
      if (pin.version === null) return [`pnpm-lock.yaml gives @playwright/test for ${pin.where} as "${pin.raw}", not a version this check can read: check ${image.name}'s image (v${image.version}) against it by hand`];
      if (pin.version === image.version) return [];
      return [`set ${image.name}'s image to mcr.microsoft.com/playwright:v${pin.version}${image.suffix}, the @playwright/test of ${pin.where} in pnpm-lock.yaml (now v${image.version}${image.suffix})`];
    });
  });
  need("playwright-image", imageProblems.length === 0, [...new Set(imageProblems)].join("; "));

  // Older pnpm versions have published security advisories. A dependency released minutes ago may be malicious, and nobody has had time to notice.
  const pnpm = /^pnpm@(\d+)\.(\d+)\.(\d+)/.exec(String(pkg.packageManager ?? ""));
  const wanted = MIN_PNPM.split(".").map(Number);
  const behind = !pnpm || [1, 2, 3].map((one) => Number(pnpm[one])).reduce((order, part, index) => (order !== 0 ? order : Math.sign(part - wanted[index])), 0) < 0;
  need("pnpm-version", !behind, `set "packageManager": "pnpm@${MIN_PNPM}" or later in package.json (now "${pkg.packageManager ?? "none"}")`);
  const workspace = existsSync(at(root, "pnpm-workspace.yaml")) ? withoutComments(read(at(root, "pnpm-workspace.yaml"))) : "";
  const age = Number(/^minimumReleaseAge:\s*(\d+)\s*$/m.exec(workspace)?.[1] ?? 0);
  need("release-cooldown", age >= MIN_RELEASE_AGE && /^strictDepBuilds:\s*true\s*$/m.test(workspace), `put minimumReleaseAge: ${MIN_RELEASE_AGE}, minimumReleaseAgeExclude: ['@johnmorrisdotca/*'] and strictDepBuilds: true in pnpm-workspace.yaml (kazoku-ui's templates/tooling/pnpm-workspace.yaml)`);

  const words = [readme, ...guides.map((name) => read(at(root, "docs", "guides", name)))].join("\n");
  for (const [item, one] of Object.entries(USAGE)) need(item, one.find.test(words), `add ${one.label} to the README or a guide, as a copy-paste example that a test runs`);
  return { id, missing, exempt: exempted };
}

/** The problems as lines of text, for a test or a person. */
export const standardProblems = (root = ".") => standardOf(root).missing.map((one) => `${one.item}: ${one.say}`);

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const result = standardOf(process.argv[2] ?? ".");
  for (const one of result.exempt) console.log(`n/a  ${one.item}: ${one.reason}`);
  if (result.missing.length === 0) console.log(`ok   ${result.id} has every item of the family's list`);
  else {
    console.log(`${result.id} is missing ${result.missing.length} item${result.missing.length === 1 ? "" : "s"} of the family's must-have list (spx-stats docs/package-work.md):`);
    for (const one of result.missing) console.log(`- ${one.item}: ${one.say}`);
    process.exit(1);
  }
}
