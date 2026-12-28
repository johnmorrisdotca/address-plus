// The API reference, made from the source: every export of every entry point in package.json, with its
// signature and its comment, read with the TypeScript compiler the package is built with, and for every
// function one example, run against the built package so the answer printed beside it is the real one.
// The docs build supplies the API page. This script also writes the reference for docs/api.md.
import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import ts from "typescript";

import { familyHeader } from "@johnmorrisdotca/kazoku-ui/family-template";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as {
  name: string;
  version: string;
  exports: Record<string, { import: string; default?: string } | { import?: string; default: string } | string>;
};

type EntryTarget = Exclude<(typeof pkg.exports)[string], string>;
type Api = ReturnType<typeof apiOf>;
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

/** The header's line on the name links to the README's "The name"; address-plus has none, so it links to the README. */
type HeaderOptions = { id: string; links: { href: string; say: string }[] };
export const header = (options: HeaderOptions) =>
  (familyHeader as (options: HeaderOptions) => string)(options).replace("#the-name", "#readme");
