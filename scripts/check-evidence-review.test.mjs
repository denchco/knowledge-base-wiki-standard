import test from "node:test";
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
