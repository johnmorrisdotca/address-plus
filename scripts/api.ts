// The API reference, made from the source: every export of every entry point in package.json, with its
// signature and its comment, read with the TypeScript compiler the package is built with, and for every
// function one example, run against the built package so the answer printed beside it is the real one.
// `apiOf()` is the data; `apiPage()` is the page the demo site serves as api.html; `apiMarkdown()` is the
// same reference as docs/api.md. A dev-only tool: the package itself does not depend on it.
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import ts from "typescript";

import {
  FAMILY_SCRIPT,
  familyFooter,
  familyHead,
  familyHeader,
  familyUnreviewed,
} from "@johnmorrisdotca/kazoku-ui/family-template";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
  name: string;
  version: string;
  exports: Record<string, { import: string; default?: string } | { import?: string; default: string } | string>;
};

type EntryTarget = Exclude<(typeof pkg.exports)[string], string>;
type Api = ReturnType<typeof apiOf>;
type ApiExport = Api[number]["exports"][number];
type RunExample = { code: string; result: string };
type RunExamples = Record<string, RunExample | undefined>;

export const MEMBER = { id: "address-plus", name: "Address Plus", kana: "アドレスプラス" };

/** The data: URI of the page's icon: an envelope on the family's green. */
export const ICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='20' fill='%232f5d4a'/%3E%3Crect x='20' y='28' width='60' height='44' rx='5' fill='none' stroke='%23f3efe4' stroke-width='5'/%3E%3Cpath d='M22 31 50 54 78 31' fill='none' stroke='%23f3efe4' stroke-width='5' stroke-linejoin='round'/%3E%3C/svg%3E";

// Every export's example lives in its TSDoc, under @example, as a fenced block: the code, whose last line is the
// expression shown, then a line `// → <answer>`. `exampleOf` takes the block apart; the site and the docs check run
// the code against the built package, and the check holds the written answer to the real one.
const FENCE = /^```\w*\s*$/;
const ANSWER = /^\/\/ → (.*)$/;

/** The code and the written answer of an @example block: { code, answer }. */
export function exampleOf(text: string) {
  const lines = text
    .split("\n")
    .map((line) => line.trimEnd())
    .filter((line) => !FENCE.test(line.trim()));
  while (lines.length > 0 && lines.at(-1)?.trim() === "") lines.pop();
  const last = lines.at(-1)?.trim().match(ANSWER);
  if (last) lines.pop();
  return { answer: last ? last[1] : undefined, code: lines.join("\n").trim() };
}

/** The source file an entry in `exports` is built from: ./dist/jp/index.js is src/jp/index.ts. */
const sourceOf = (entry: EntryTarget) =>
  resolve(root, (entry.import ?? entry.default)!.replace("./dist/", "src/").replace(/\.js$/, ".ts"));

const clip = (text: string, most = 420) => {
  const one = text.replace(/\s+/g, " ").trim();
  return one.length > most ? `${one.slice(0, most - 1)}…` : one;
};

// The package writes its comments with //, not /** */, so a declaration with no doc comment is described by the
// // lines straight above it (or above the statement that holds it).
function leadingComment(declaration: ts.Declaration | undefined) {
  if (declaration === undefined) return "";
  const holder = ts.isVariableDeclaration(declaration) ? declaration.parent.parent : declaration;
  const source = holder.getSourceFile().getFullText();
  const ranges = ts.getLeadingCommentRanges(source, holder.getFullStart()) ?? [];
  return ranges
    .filter((range) => range.kind === ts.SyntaxKind.SingleLineCommentTrivia)
    .map((range) => source.slice(range.pos + 2, range.end).trim())
    .join(" ")
    .trim();
}

/** Every entry point with its exports: [{ entry, name, exports: [{ name, kind, signature, doc }] }]. */
export function apiOf() {
  const entries = Object.entries(pkg.exports)
    .filter((item): item is [string, EntryTarget] => !item[0].includes("*") && typeof item[1] === "object")
    .map(([key, entry]) => ({
      key,
      name: key === "." ? pkg.name : `${pkg.name}/${key.slice(2)}`,
      file: sourceOf(entry),
    }));
  const config = ts.getParsedCommandLineOfConfigFile(
    join(root, "tsconfig.json"),
    {},
    { ...ts.sys, onUnRecoverableConfigFileDiagnostic: () => undefined },
  );
  if (!config) throw new Error("Cannot read tsconfig.json for the API reference");
  const program = ts.createProgram(
    entries.map((entry) => entry.file),
    { ...config.options, noEmit: true },
  );
  const checker = program.getTypeChecker();
  return entries.map(({ key, name, file }) => {
    const source = program.getSourceFile(file);
    const module = source && checker.getSymbolAtLocation(source);
    if (!module) throw new Error(`Cannot read API exports from ${file}`);
    const exports = checker.getExportsOfModule(module).map((symbol) => {
      const target = symbol.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(symbol) : symbol;
      const declaration = target.declarations?.[0];
      if (!declaration) throw new Error(`Cannot find the declaration of ${symbol.name} in ${file}`);
      const doc =
        ts.displayPartsToString(target.getDocumentationComment(checker)).trim() || leadingComment(declaration);
      const tags = target.getJsDocTags(checker).map((tag) => ({
        name: tag.name,
        text: ts.displayPartsToString(tag.text ?? []).trim(),
      }));
      const params = tags
        .filter((tag) => tag.name === "param")
        .map((tag) => {
          const [, name, text] = tag.text.match(/^(\S+)\s*(?:-\s*)?([\s\S]*)$/) ?? [];
          return { name, text };
        });
      const returns = tags.find((tag) => tag.name === "returns")?.text;
      const exampleTag = tags.find((tag) => tag.name === "example");
      const example = exampleTag ? exampleOf(exampleTag.text) : undefined;
      let kind = "const";
      let signature = "";
      // What a function takes and gives back, for the docs check: every parameter needs an @param, and anything
      // but void an @returns.
      let parameterNames: string[] = [];
      let returnsVoid = true;
      const callable = checker.getTypeOfSymbolAtLocation(target, declaration).getCallSignatures()[0];
      if (callable && !(target.flags & (ts.SymbolFlags.TypeAlias | ts.SymbolFlags.Interface))) {
        parameterNames = callable.getParameters().map((parameter) => parameter.name);
        returnsVoid = checker.typeToString(callable.getReturnType()) === "void";
      }
      if (target.flags & ts.SymbolFlags.Function) {
        kind = "function";
        const type = checker.getTypeOfSymbolAtLocation(target, declaration);
        signature = type
          .getCallSignatures()
          .map(
            (call) =>
              `${symbol.name}${checker.signatureToString(call, declaration, ts.TypeFormatFlags.NoTruncation | ts.TypeFormatFlags.WriteArrowStyleSignature).replace(/ => /, ": ")}`,
          )
          .join("\n");
      } else if (target.flags & (ts.SymbolFlags.TypeAlias | ts.SymbolFlags.Interface)) {
        kind = "type";
        // Kept as written, line by line: the package's types carry // comments, which one line would swallow.
        const written = declaration
          .getText()
          .replace(/^export /, "")
          .split("\n");
        signature = written.length > 40 ? [...written.slice(0, 39), "  …"].join("\n") : written.join("\n");
      } else {
        const type = checker.getTypeOfSymbolAtLocation(target, declaration);
        if (type.getCallSignatures().length > 0) kind = "function";
        signature = clip(`${symbol.name}: ${checker.typeToString(type, declaration, ts.TypeFormatFlags.NoTruncation)}`);
      }
      return {
        name: symbol.name,
        kind,
        signature: kind === "function" ? clip(signature, 600) : signature,
        doc,
        params,
        returns,
        example,
        parameterNames,
        returnsVoid,
      };
    });
    exports.sort((a, b) => a.name.localeCompare(b.name, "en"));
    return { entry: key, name, exports };
  });
}

/** Show a value the way a reader would write it: JSON, with a regular expression or undefined spelled out. */
export function shown(value: unknown) {
  if (value === undefined) return "undefined";
  if (value instanceof RegExp) return String(value);
  return clip(JSON.stringify(value), 360);
}

/** The package's own scope, as an example sees it: every named export of every entry point, and the default as `parser`. */
export async function exampleScope() {
  const library: Record<string, unknown> = await import(pathToFileURL(join(root, "dist", "index.js")).href);
  const { default: parser, ...named } = library;
  // The country entry points' exports join the scope, so an example may hand australia to parseLocation.
  const countryEntries = ["jp", "au", "gb", "fr", "de", "nl", "es", "it", "nz", "in", "kr", "br"];
  const countries: Record<string, unknown>[] = await Promise.all(
    countryEntries.map((entry) => import(pathToFileURL(join(root, "dist", entry, "index.js")).href)),
  );
  const elements: Record<string, unknown> = await import(pathToFileURL(join(root, "dist", "element.js")).href);
  const modules = new Map<string, Record<string, unknown>>([
    [pkg.name, library],
    ...countryEntries.map((entry, index) => [`${pkg.name}/${entry}`, countries[index]] as const),
    [`${pkg.name}/element`, elements],
    [`${pkg.name}/element/define`, elements],
  ]);
  const scope: Record<string, unknown> = { ...Object.assign({}, ...countries), ...elements, ...named, parser };
  return (code: string): unknown => {
    const source = ts.createSourceFile("example.ts", code, ts.ScriptTarget.Latest, true);
    const bindings = { ...scope };
    for (const statement of source.statements) {
      if (!ts.isImportDeclaration(statement)) continue;
      const clause = statement.importClause;
      if (!clause || clause.isTypeOnly) continue;
      const from = statement.moduleSpecifier;
      if (!ts.isStringLiteral(from)) throw new Error("An example must import from a string literal");
      const module = modules.get(from.text);
      if (!module) throw new Error(`Example imports an unsupported package: ${from.text}`);
      if (clause.name) bindings[clause.name.text] = module.default;
      if (clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
        for (const binding of clause.namedBindings.elements) {
          if (!binding.isTypeOnly) bindings[binding.name.text] = module[(binding.propertyName ?? binding.name).text];
        }
      } else if (clause.namedBindings) bindings[clause.namedBindings.name.text] = module;
    }
    const statements = source.statements.filter((statement) => !ts.isImportDeclaration(statement));
    const last = statements.at(-1);
    if (!last || !ts.isExpressionStatement(last))
      throw new Error("An example must end in an expression or console.log of its answer.");
    let expression = last.expression;
    if (ts.isCallExpression(expression) && expression.expression.getText(source) === "console.log") {
      if (expression.arguments.length !== 1) throw new Error("An expected-answer example must log exactly one value.");
      expression = expression.arguments[0];
    }
    const prefix = statements
      .slice(0, -1)
      .map((statement) => statement.getText(source))
      .join("\n");
    const body = ts.transpileModule(`${prefix}\nreturn (${expression.getText(source)});`, {
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext },
    }).outputText;
    const names = Object.keys(bindings).filter((key) => /^[A-Za-z_$][\w$]*$/.test(key));
    return new Function(...names, body)(...names.map((key) => bindings[key]));
  };
}

/**
 * Run each export's @example against the built package, and every line of `extra` too: { [name]: { code, result } }.
 * An export with no example stops the build, so that a new export cannot reach the page without one.
 */
export async function runExamples(api: Api, extra: Record<string, string> = {}) {
  const run = await exampleScope();
  const missing = api.flatMap((entry) => entry.exports.filter((one) => !one.example).map((one) => one.name));
  if (missing.length > 0)
    throw new Error(
      `No @example for ${[...new Set(missing)].join(", ")}: add one to its TSDoc (pnpm docs:legacy-check)`,
    );
  const examples: Record<string, string> = {};
  for (const entry of api) for (const one of entry.exports) examples[one.name] = one.example!.code;
  const out: Record<string, RunExample> = {};
  for (const [name, code] of Object.entries({ ...examples, ...extra })) out[name] = { code, result: shown(run(code)) };
  return out;
}

const escapeHtml = (text: unknown) =>
  String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** A comment as HTML: one paragraph, with `code` in backticks. Nothing else is read as markup. */
const prose = (doc: string) => `<p>${escapeHtml(doc.replace(/\n/g, " ")).replace(/`([^`]+)`/g, "<code>$1</code>")}</p>`;
const anchor = (entry: string, name: string) => `${entry === "." ? "main" : entry.slice(2)}-${name}`;
const exampleHtml = (example: RunExample | undefined) =>
  example === undefined
    ? ""
    : `<pre class="api-example"><code>${escapeHtml(example.code)}\n// ${escapeHtml(example.result)}</code></pre>`;

/** The parameters and what is returned, as a short list under the comment. */
const tagsHtml = (one: ApiExport) => {
  const rows = [
    ...one.params.map((param) => `<li><code>${escapeHtml(param.name)}</code> ${proseInline(param.text)}</li>`),
    ...(one.returns ? [`<li><b>Returns</b> ${proseInline(one.returns)}</li>`] : []),
  ];
  return rows.length === 0 ? "" : `<ul class="api-tags">${rows.join("")}</ul>`;
};
const proseInline = (text: string) => escapeHtml(text.replace(/\n/g, " ")).replace(/`([^`]+)`/g, "<code>$1</code>");

/** The reference as one page's body, between the family's header and footer. */
export function apiBody(api: Api, examples: RunExamples) {
  const total = api.reduce((sum, entry) => sum + entry.exports.length, 0);
  const contents = api
    .map(
      (entry) =>
        `<li><a href="#${anchor(entry.entry, "")}"><code>${escapeHtml(entry.name)}</code></a> <span class="fam-muted">${entry.exports.length}</span></li>`,
    )
    .join("\n");
  const sections = api
    .map(
      (entry) => `<section class="api-entry" id="${anchor(entry.entry, "")}">
        <h2><code>${escapeHtml(entry.name)}</code></h2>
        <p class="api-names">${entry.exports.map((one) => `<a href="#${anchor(entry.entry, one.name)}">${escapeHtml(one.name)}</a>`).join(" ")}</p>
        ${entry.exports
          .map(
            (one) => `<article id="${anchor(entry.entry, one.name)}" data-kind="${one.kind}">
          <h3><span class="fam-badge">${one.kind}</span> ${escapeHtml(one.name)}</h3>
          <pre>${escapeHtml(one.signature)}</pre>
          ${one.doc === "" ? "" : prose(one.doc)}
          ${tagsHtml(one)}
          ${exampleHtml(examples[one.name])}
        </article>`,
          )
          .join("\n")}
      </section>`,
    )
    .join("\n");
  return {
    total,
    html: `<section class="api-contents"><p class="fam-fine">${pkg.name} ${pkg.version} · ${api.length} entry points · ${total} exports</p><ul>${contents}</ul></section>\n${sections}`,
  };
}

/** The same reference as Markdown, for docs/api.md: every entry point, every export, and each function's example. */
export function apiMarkdown(api: Api, examples: RunExamples) {
  const fence = "```";
  const parts = [
    "# API reference",
    "",
    `Every export of every entry point of ${pkg.name} ${pkg.version}, with its signature, its TSDoc (what it does, each parameter, what it returns) and one example with the answer it gives. Made from the source by \`pnpm docs:make\`, and \`pnpm docs:legacy-check\` holds every example's answer to the built package; the demo API anchor index at https://johnmorrisdotca.github.io/address-plus/api.html links to the individual documentation pages. Editors show the same TSDoc on hover, from the published type definitions.`,
  ];
  for (const entry of api) {
    parts.push("", `## ${entry.name}`, "");
    for (const one of entry.exports) {
      parts.push(`### ${one.name}`, "", `${one.kind}`, "", `${fence}ts`, one.signature, fence, "");
      if (one.doc !== "") parts.push(one.doc.replace(/\n/g, " "), "");
      for (const param of one.params) parts.push(`- \`${param.name}\`: ${param.text.replace(/\n/g, " ")}`);
      if (one.returns) parts.push(`- Returns: ${one.returns.replace(/\n/g, " ")}`);
      if (one.params.length > 0 || one.returns) parts.push("");
      const example = examples[one.name];
      if (example !== undefined) parts.push(`${fence}js`, example.code, `// ${example.result}`, fence, "");
    }
  }
  return `${parts.join("\n").trimEnd()}\n`;
}

/** The reference page's own words, in both languages, under the names the family's header and footer ask for. */
export const API_WORDS = {
  en: {
    pitch:
      "Every export of every entry point, with its signature, what it does, each parameter and what it returns, and one example with the answer it gives. Made from the source when the site is built, so it cannot fall behind the code.",
    name: "",
    nameLink: "README",
    foot: "Made from the package's own source; every example was run against the built package.",
    pageBack: "Demo",
  },
  ja: {
    pitch:
      "すべてのエントリーポイントのすべてのエクスポートを、シグネチャ、概要、各引数、戻り値とともに一覧にしています。どのエクスポートにも例を一つ付け、その結果も載せています。サイトのビルド時にソースから生成するため、コードとずれることはありません。",
    name: "",
    nameLink: "README（英語）",
    foot: "このパッケージ自体のソースから生成しています。例はすべて、ビルドしたパッケージで実際に実行した結果です。",
    pageBack: "デモ",
  },
};

/** The stylesheet of the reference, written beside the family's own as api.css. It uses the family's variables. */
// Keep the original banner so the generated stylesheet stays byte-identical.
export const API_CSS = `/* The API reference page: made by scripts/api.mjs. */
.api-contents ul { list-style: none; margin: 8px 0 0; padding: 0; display: grid; grid-template-columns: repeat(auto-fill, minmax(min(100%, 330px), 1fr)); gap: 0 12px; font-size: .9rem; }
.api-contents li a { display: inline-flex; align-items: center; min-height: 44px; overflow-wrap: anywhere; }
.api-contents p { margin: 0 0 4px; }
.api-entry { margin-top: 28px; min-width: 0; }
.api-entry h2 { font-size: 1.15rem; margin: 0 0 6px; overflow-wrap: anywhere; }
.api-names { display: flex; flex-wrap: wrap; gap: 2px 12px; margin: 0 0 12px; font-size: .85rem; }
.api-names a { font-family: var(--mono); display: inline-flex; align-items: center; min-height: 32px; }
.api-entry article { border-top: 1px solid var(--rule); padding: 12px 0; display: grid; gap: 8px; min-width: 0; }
.api-entry article > * { min-width: 0; max-width: 100%; }
.api-entry h3 { margin: 0; font-size: 1rem; font-family: var(--mono); overflow-wrap: anywhere; display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.api-entry h3 .fam-badge { font-family: var(--font); font-weight: 600; }
.api-entry p { margin: 0; line-height: 1.5; max-width: 72ch; overflow-wrap: anywhere; }
.api-entry p.api-names { max-width: none; }
.api-entry pre { white-space: pre-wrap; overflow-wrap: anywhere; }
.api-tags { margin: 0; padding-left: 1.2em; display: grid; gap: 4px; font-size: .92rem; max-width: 72ch; }
.api-tags li { overflow-wrap: anywhere; }
.api-entry pre.api-example { background: color-mix(in srgb, var(--surface) 60%, var(--page)); }
`;

/** The header's line on the name links to the README's "The name"; address-plus has none, so it links to the README. */
type HeaderOptions = { id: string; links: { href: string; say: string }[] };
export const header = (options: HeaderOptions) =>
  (familyHeader as (options: HeaderOptions) => string)(options).replace("#the-name", "#readme");

/** The whole page, api.html: the family's header and footer around the reference. */
export function apiPage({ api, examples }: { api: Api; examples: RunExamples }) {
  const { id, name } = MEMBER;
  const body = apiBody(api, examples);
  return `<!doctype html>
<html lang="en">
  <head>
    ${familyHead({ id, title: `${name} API reference: every export, with its signature and an example`, description: `The API reference of ${pkg.name}, the US, Canadian and Japanese address parser: every export of every entry point, with its signature, its comment and a worked example, made from the source.`, ogTitle: undefined, ogDescription: undefined })}
    <link rel="icon" href="${ICON}" />
    <link rel="stylesheet" href="family.css" />
    <link rel="stylesheet" href="api.css" />
  </head>
  <body>
    <main>
      ${header({ id, links: [{ href: "./", say: "pageBack" }] })}
      ${body.html}
      ${familyUnreviewed({ id })}
      ${familyFooter({ id })}
    </main>
    <script>${FAMILY_SCRIPT}</script>
    <script type="module" src="kazoku-parts.js"></script>
    <script>familyLanguage({ id: ${JSON.stringify(id)}, words: ${JSON.stringify(API_WORDS)} });</script>
  </body>
</html>
`;
}
