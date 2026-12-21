import test from "node:test";
import { readFileSync } from "node:fs";
import { markdownAlternate, outputRoute } from "./publish-llms.mjs";
import assert from "node:assert/strict";
import { reviewInputs, requireEvidenceReview } from "./check-evidence-review.mjs";

test("a review covers the exact claim, status, qualification and registered source", () => {
  const matrix = "| Opening | [SRC-001](sources.md#src-001) | Corrected | No closing time |";
  const register = "| SRC-001 | Correction | Saturday, 10:00 |";
  const records = [{ ...reviewInputs(matrix, register)[0], reviewer: "Fixture", reviewed: "2026-10-01", assessment: "The correction covers opening only." }];
  const check = (row = matrix, source = register, reviews = records) => requireEvidenceReview(row, source, reviews, "2026-10-02");
  check();
  check(matrix, register + "\n| SRC-002 | Unrelated |");
  for (const field of ["Opening", "Corrected", "No closing time", "SRC-001"]) assert.throws(() => check(matrix.replace(field, "changed")));
  assert.throws(() => check(matrix, register.replace("10:00", "09:00")));
  assert.throws(() => check(matrix, register, []));
  assert.throws(() => check(matrix, register, [...records, ...records]));
  for (const change of [{ reviewer: "" }, { reviewed: "2026-02-30" }, { reviewed: "2026-10-03" }, { assessment: "" }]) {
    assert.throws(() => check(matrix, register, [{ ...records[0], ...change }]));
  }
});

const header = "| Claim | Support | State | Limitation |\n|---|---|---|---|";
const original = "| Opening | SRC-001 | Corrected | No closing time |";
const register = "| SRC-001 | Correction | Saturday, 10:00 |";
const reviewed = (matrix, sources = register) => reviewInputs(matrix, sources).map(input => ({
  ...input, reviewer: "Fixture", reviewed: "2026-10-01", assessment: "Verified opening only.",
}));

test("every displayed claim needs review, including indented rows and optional outside pipes", () => {
  const matrix = [header, original].join("\n");
  const first = reviewed(matrix);
  for (const extra of [
    " | Another opening | SRC-001 | Review | Example only |",
    "Another opening | SRC-001 | Review | Example only |",
    "| Another opening | SRC-001 | Review | Example only",
    "Another opening | SRC-001 | Review | Example only",
    "| Claim | SRC-001 | Review | Example only |",
  ]) {
    const updated = matrix + "\n" + extra;
    assert.throws(() => requireEvidenceReview(updated, register, first), /every current claim/);
    const all = reviewed(updated);
    assert.equal(all.length, 2);
    requireEvidenceReview(updated, register, all);
    assert.throws(() => requireEvidenceReview(updated.replace("Example only", "Revised"), register, all), /Review changed/);
  }
});

test("borderless tables and indented source entries bind reviews to the original rows", () => {
  const matrix = "Claim | Support | State | Limitation\r\n:--- | --- | --- | ---:\r\nOpening | SRC-001 | Corrected | No closing time";
  for (const sources of ["  " + register, "SRC-001 | Correction | Saturday, 10:00"]) {
    const records = reviewed(matrix, sources);
    requireEvidenceReview(matrix, sources, records);
    assert.throws(() => requireEvidenceReview(matrix, sources.replace("10:00", "09:00"), records), /Review changed/);
    assert.throws(() => reviewInputs(matrix, register + "\n" + sources), /duplicate source/);
  }
});

test("reject unsupported rows rather than silently omitting or shifting evidence", () => {
  const matrix = [header, original].join("\n");
  for (const row of [
    "A claim without separators",
    " | Claim missing state | SRC-001 | | Limitation |",
    "Claim | Support | State | Limitation",
    "|---|---|---|---|",
    "Opening | SRC-001 | Corrected | No closing time | Extra",
    "<table><tr><td>Unreviewed</td></tr></table>",
  ]) assert.throws(() => reviewInputs(matrix + "\n" + row, register), /DKBWS-EVID-002/);
  assert.throws(() => reviewInputs(header.replace("---", "broken") + "\n" + original, register), /separator/);
  assert.throws(() => reviewInputs(matrix.replace("SRC-001", "SRC-0010"), register), /unknown/);
});

test("only simple frontmatter and standalone authoring comments are skipped", () => {
  const matrix = [header, original, "<!-- Link each displayed source identity independently. -->"].join("\n");
  const records = reviewed(original);
  const withMetadata = "---\ntype: Evidence Matrix\n---\n\n# Evidence matrix\n\n" + matrix;
  requireEvidenceReview(withMetadata, register, records);
  assert.throws(() => reviewInputs("---\n" + matrix + "\n---\n" + matrix, register), /frontmatter/);
  assert.throws(() => reviewInputs("---\ntitle: Missing delimiter\n" + matrix, register), /frontmatter/);
  assert.throws(() => reviewInputs(matrix + "\n<!-- note -->Unreviewed<!-- note -->", register), /evidence row/);
});

test("the AI-readable reading room example preserves both notices and the limits of the correction", () => {
  const read = file => readFileSync(new URL("../docs/" + file, import.meta.url), "utf8");
  const guide = "guides/reader-journey.md";
  const first = "guides/reading-room/first-notice.md";
  const correction = "guides/reading-room/correction.md";
  const sources = new Set([guide, first, correction]);
  const base = "https://example.org/wiki/";
  const alternate = file => markdownAlternate(read(file), file, base, sources);
  const target = file => base + outputRoute(file) + "index.md";
  assert.ok(read("llms.txt").includes("(" + outputRoute(guide) + "index.md)"));
  const answer = alternate(guide).split("## Check a corrected claim")[1];
  assert.match(answer, /opens at 10:00 on Saturday.*closing time is unknown/);
  for (const [time, notice] of [["10:00", correction], ["09:00", first]]) {
    const row = answer.split("\n").find(line => line.startsWith("| " + time + " |"));
    assert.ok(row?.includes("(" + target(notice) + ")"), "Wrong notice for " + time);
    const text = alternate(notice);
    assert.match(text, /Fictional example/);
    assert.ok(text.includes("(" + target(guide) + "#check-a-corrected-claim)"));
  }
  assert.match(alternate(first), /Superseded[\s\S]*> .*opens at 09:00 on Saturday/);
  assert.match(alternate(correction), /> .*opens at 10:00 on Saturday.*replaces.*09:00/);
  assert.ok(alternate(correction).includes("(" + target(first) + ")"));
  assert.ok(alternate(first).includes("(" + target(correction) + ")"));
});
