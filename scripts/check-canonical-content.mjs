#!/usr/bin/env node

import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";

const failures = [];
const root = process.cwd();

// Accept one four-column Markdown matrix. Never filter rows by their first
// character: Markdown renders indented rows and rows without outer pipes.
export function parseEvidence(matrix, register) {
  const sources = new Map();
  for (const row of register.split(/\r?\n/)) {
    const id = row.match(/^\s*\|?\s*(SRC-\d+)\s*\|/)?.[1];
    if (!id) continue; // The register also has notes and unrelated tables.
    if (!/^SRC-\d{3}$/.test(id)) throw new Error("DKBWS-EVID-001: invalid source identity " + id);
    if (sources.has(id)) throw new Error("DKBWS-EVID-001: duplicate source " + id);
    sources.set(id, row);
  }
  if (!sources.size) throw new Error("DKBWS-EVID-001: source register contains no stable SRC-NNN identities");

  // Only skip simple metadata, a heading and standalone authoring comments.
  // A second delimiter must never swallow part of a rendered table.
  const body = matrix.replace(/^\uFEFF/, "").split(/\r?\n/);
  if (body[0] === "---") {
    const end = body.indexOf("---", 1);
    if (end === -1 || body.slice(1, end).some(line => !/^(?:[\w-]+:\s*[^|<>]*|#[^|<>]*|\s*)$/.test(line))) {
      throw new Error("DKBWS-EVID-002: expected simple key-value frontmatter with a closing delimiter");
    }
    body.splice(0, end + 1);
  }
  const lines = body.filter(line => line.trim() && !/^<!--(?:(?!--).)*-->$/.test(line.trim()));
  if (/^#\s+[^|<>]+$/.test(lines[0])) lines.shift();

  // The renderer only strips outside pipes when the header uses a border.
  const split = (row, bordered = true) => {
    const line = row.trim();
    return (bordered ? line.replace(/^\||\|$/g, "") : line).split("|").map(cell => cell.trim());
  };
  let bordered = true;
  if (split(lines[0] ?? "").join("|") === "Claim|Support|State|Limitation") {
    bordered = /^\||\|$/.test(lines.shift().trim());
    const separator = split(lines.shift() ?? "", bordered);
    if (separator.length !== 4 || !separator.every(cell => /^:?-+:?$/.test(cell))) {
      throw new Error("DKBWS-EVID-002: expected a four-column evidence matrix separator");
    }
  }
  if (!lines.length) throw new Error("DKBWS-EVID-002: evidence matrix has no claim rows");
  const claims = lines.map((row, index) => {
    const cells = split(row, bordered);
    const label = "DKBWS-EVID-002: evidence row " + (index + 1);
    if (cells.length !== 4 || cells.some(cell => !cell) || /\\\||<\/?(?:table|tr|th|td)\b/i.test(row)) {
      throw new Error(label + " must have exactly four plain Markdown cells (claim, support, state, limitation)");
    }
    const [claim, support] = cells;
    const ids = [...new Set(support.match(/\bSRC-\d+\b/g) ?? [])];
    if (!ids.length) throw new Error(label + " has no registered source identity");
    for (const id of ids) if (!sources.has(id)) throw new Error(label + " cites unknown " + id);
    return { row, claim, ids };
  });
  return { sources, claims };
}

if (import.meta.main) {
  let evidence;
  try {
    evidence = parseEvidence(read("docs/evidence-matrix.md"), read("docs/sources.md"));
  } catch (error) {
    failures.push(error.message);
  }
  if (!read("docs/validation-queue.md").includes("# Validation queue")) {
    failures.push("DKBWS-EVID-002: validation queue is missing its canonical heading");
  }

  const llmWiki = read("docs/llm-wiki/index.md");
  for (const [label, pattern] of [
    ["read order", /## Read first/],
    ["ingest workflow", /\*\*Ingest\*\*/],
    ["query workflow", /\*\*Query\*\*/],
    ["lint workflow", /\*\*Lint\*\*/],
    ["authority boundary", /authority/i],
    ["generated-content boundary", /generated/i],
  ]) {
    if (!pattern.test(llmWiki)) failures.push(`DKBWS-LLM-001: LLM Wiki lacks ${label}`);
  }

  const security = read("SECURITY.md");
  const sourcePolicy = read("SOURCE_POLICY.md");
  const licensing = read("LICENSING.md");
  const securitySpec = read("docs/spec/security-and-sources.md");
  for (const id of [
    "secrets-and-authorization",
    "personal-and-confidential-data",
    "copyright-licensing-and-retention",
    "untrusted-and-generated-content",
  ]) {
    if (!securitySpec.includes(id)) failures.push(`DKBWS-SEC-001: missing declared subcontrol ${id}`);
  }
  requirePatterns("DKBWS-SEC-001 secrets-and-authorization", security, [
    /Secrets stay outside/, /explicit authorization/, /least-privilege/,
  ]);
  requirePatterns("DKBWS-SEC-001 personal-and-confidential-data", `${security}\n${sourcePolicy}`, [
    /Personal or confidential data/, /redacted/, /access-controlled/, /Deletion and correction/,
  ]);
  requirePatterns("DKBWS-SEC-001 copyright-licensing-and-retention", `${sourcePolicy}\n${licensing}`, [
    /licen[cs]e/i, /Do not redistribute/, /retention/i, /removal consequences|Deletion and correction/,
  ]);
  requirePatterns("DKBWS-SEC-001 untrusted-and-generated-content", security, [
    /untrusted inputs/, /must not execute/, /no independent evidence authority/, /sanitized/,
  ]);

  const markdownFiles = [...walkMarkdown("docs"), ...walkMarkdown("knowledge")];
  const known = new Set(markdownFiles);
  const inbound = new Map(markdownFiles.map((file) => [file, []]));
  for (const sourceFile of markdownFiles) {
    const content = read(sourceFile);
    for (const match of content.matchAll(/!?\[[^\]]*\]\(([^)\s]+)(?:\s+["'][^"']*["'])?\)/g)) {
      const rawTarget = match[1].split("#")[0].split("?")[0].replace(/^<|>$/g, "");
      if (!rawTarget || /^(?:https?:|mailto:|tel:|data:)/i.test(rawTarget)) continue;
      const resolved = path.normalize(path.join(path.dirname(sourceFile), rawTarget)).split(path.sep).join("/");
      if (known.has(resolved) && resolved !== sourceFile) inbound.get(resolved).push(sourceFile);
    }
  }
  for (const [file, sourcesForFile] of inbound) {
    if (["docs/index.md", "knowledge/index.md"].includes(file)) continue;
    if (sourcesForFile.length === 0) failures.push(`DKBWS-LINK-001: ${file} has no contextual Markdown inbound link`);
  }

  if (failures.length) {
    console.error("Canonical content contract failed:");
    for (const failure of failures) console.error(`- ${failure}`);
    process.exit(1);
  }

  console.log(
    `Canonical content contracts passed: ${evidence.sources.size} stable sources, ${evidence.claims.length} governed claims, ` +
    `LLM operating model, ${markdownFiles.length - 2} context-linked pages, and four security subcontrols.`,
  );
}

function read(file) {
  const absolute = path.join(root, file);
  if (!existsSync(absolute)) {
    failures.push(`missing ${file}`);
    return "";
  }
  return readFileSync(absolute, "utf8");
}

function requirePatterns(label, source, patterns) {
  for (const pattern of patterns) if (!pattern.test(source)) failures.push(`${label}: missing declaration matching ${pattern}`);
}

function walkMarkdown(directory) {
  const found = [];
  if (!existsSync(directory)) return found;
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const child = path.join(directory, entry.name).split(path.sep).join("/");
    if (entry.isDirectory()) {
      if (child === "docs/assets") continue;
      found.push(...walkMarkdown(child));
    } else if (entry.isFile() && entry.name.endsWith(".md")) {
      found.push(child);
    }
  }
  return found.sort();
}
