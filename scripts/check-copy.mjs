#!/usr/bin/env node
// Copy lint (Copy-and-typography spec §1.4): every visible string lives in the content modules and follows the style sheet.
// Usage: node scripts/check-copy.mjs
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";

const ROOT = process.cwd();
const CONTENT = [
  "src/content/copy.ts",
  "src/content/faq.ts",
  "src/content/llms.ts",
  "src/lib/projects.ts",
  "src/lib/caseStudies.ts",
];
/** The only files allowed an <h1>, one each. */
const H1_FILES = new Set([
  "src/app/(journey)/page.tsx",
  "src/app/(journey)/projects/page.tsx",
  "src/app/(journey)/about/page.tsx",
  "src/app/(journey)/contact/page.tsx",
  "src/components/sections/CaseStudy.tsx",
  "src/app/not-found.tsx",
  "src/app/error.tsx",
  "src/app/global-error.tsx",
]);
/** Object keys whose values are never shown as prose. */
const DATA_KEYS =
  /^(src|href|hex|tone|id|kind|step|slug|image|trailer|video|path|url|email|linkedin|github|keywords|glyphs)$/;
/** Where Ettore may be "he": ROB-092, metadata, alt text, and The Roaster speaking about him. */
const THIRD_PERSON = /faq|rob|meta|identity|llms|alt|roaster|The Roaster/i;
const HERO_LINE = /hero\.line|heroLine/;

const RULES = [
  [/['"]/, "straight quote: use ’ “ ”"],
  [/—/, "em dash: rewrite with a comma, colon or period"],
  [/--/, "double hyphen"],
  [/\.\.\./, "three dots: use …"],
  [/ {2}/, "double space"],
  [
    /\b(passionate|innovative|cutting-edge|seamless(ly)?|world-class|unleash|elevate|journey|pixel-perfect|rockstar|ninja|guru|synergy|leverag(e|es|ing)|solutions|delve|immersive)\b|crafting digital experiences/i,
    "banned word",
  ],
  [
    /\b(colo|behavio|favo|flavo|humo|hono|labo|neighbo|rumo|armo|vapo|savo)urs?\b|\b(organi|reali|personali|recogni|optimi|customi|prioriti|minimi|maximi|emphasi|summari|visuali|categori|apologi|analy)s(e|ed|es|ing|ation)\b|\b(centre|grey|metre|theatre|catalogue)s?\b/i,
    "UK spelling",
  ],
  [
    /\b(now showing|reels?|credits|starring|cast|shot in)\b/i,
    "film word in functional copy",
  ],
];
const MAGIC = /\b(magic|wizards?|spells?|enchant\w*|quests?|realms?|forge)\b/i;
const HE = /\b(he|his|him|he’s|he’d|he’ll|himself)\b/i;

const problems = [];
const report = (file, node, sf, text, why) => {
  const { line } = sf.getLineAndCharacterOfPosition(node.getStart(sf));
  problems.push(`${file}:${line + 1}  ${why}: ${JSON.stringify(text)}`);
};

/** The chain of object keys and variable names above a node, plus the nearest `title`, to place a string. */
function pathOf(node) {
  const parts = [];
  for (let n = node.parent; n; n = n.parent) {
    if (ts.isPropertyAssignment(n) || ts.isVariableDeclaration(n))
      parts.unshift(n.name.getText());
    if (ts.isJsxAttribute(n)) parts.unshift(n.name.getText());
    if (ts.isObjectLiteralExpression(n)) {
      const title = n.properties.find(
        p => ts.isPropertyAssignment(p) && p.name.getText() === "title"
      );
      if (title) parts.unshift(title.initializer.getText());
    }
  }
  return parts.join(".");
}

function check(file, node, sf, text) {
  const path = pathOf(node);
  for (const [rule, why] of RULES)
    if (rule.test(text)) report(file, node, sf, text, why);
  // Metadata, schema and alt text keep a plain space: it is data, not a line that can break.
  if (/Ettore Serra/.test(text) && !/identity|meta|llms|alt/.test(path))
    report(file, node, sf, text, "plain space in Ettore Serra: use \\u00a0");
  if (MAGIC.test(text) && !HERO_LINE.test(path))
    report(file, node, sf, text, "magic word outside the hero line");
  if (HE.test(text) && !THIRD_PERSON.test(path))
    report(file, node, sf, text, "third person outside ROB-092 and metadata");
}

/** Prose, not identifiers, paths or URLs. */
const isProse = text => /[a-z]/i.test(text) && !/^[\w./#:@?=&%+-]*$/.test(text);

function walk(file, sf, isContent) {
  const visit = node => {
    if (
      ts.isImportDeclaration(node) ||
      ts.isExportDeclaration(node) ||
      ts.isLiteralTypeNode(node)
    )
      return;
    // The key a value sits under, directly or as an item of a list (keywords: ["…"]).
    const owner =
      node.parent && ts.isArrayLiteralExpression(node.parent)
        ? node.parent.parent
        : node.parent;
    const key =
      owner && ts.isPropertyAssignment(owner) ? owner.name.getText() : "";
    if (ts.isJsxText(node)) {
      const text = node.getText().trim();
      // Words, not glyphs: the logo's letters, a unit or a specimen's "Aa" are drawing.
      if (/[a-z]{3,}/i.test(text))
        report(file, node, sf, text, "copy hard-coded in a component");
    } else if (
      (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) &&
      isContent &&
      !DATA_KEYS.test(key) &&
      isProse(node.text)
    ) {
      check(file, node, sf, node.text);
    } else if (
      ts.isJsxAttribute(node) &&
      /^(alt|aria-label|placeholder|title|label)$/.test(node.name.getText()) &&
      node.initializer &&
      ts.isStringLiteral(node.initializer) &&
      isProse(node.initializer.text)
    ) {
      report(
        file,
        node,
        sf,
        node.initializer.text,
        "copy hard-coded in a component"
      );
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
}

const tsxFiles = dir =>
  readdirSync(dir).flatMap(name => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return tsxFiles(full);
    return full.endsWith(".tsx") ? [relative(ROOT, full)] : [];
  });

for (const file of [...CONTENT, ...tsxFiles(join(ROOT, "src"))]) {
  const source = readFileSync(join(ROOT, file), "utf8");
  const sf = ts.createSourceFile(
    file,
    source,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.TS
  );
  walk(file, sf, CONTENT.includes(file));
  const h1s = source.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1s > 1 || (h1s === 1 && !H1_FILES.has(file)))
    problems.push(`${file}  ${h1s} <h1>: one per page, only in its route`);
}

if (problems.length) {
  console.error(`copy: ${problems.length} problems\n${problems.join("\n")}`);
  process.exit(1);
}
console.log("copy: 0 problems");
