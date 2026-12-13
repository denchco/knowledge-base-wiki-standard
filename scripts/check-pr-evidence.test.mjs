import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { checkEvidence } from "./check-pr-evidence.mjs";

const sha = "b".repeat(40);
const user = { id: 7 };
const body = `## Change
Describe the scope.

## Evidence
Tested revision: ${sha}
Checks: development checks passed

## Migration
Preserve existing pins.`;
const base = {
  pr: { head: { sha }, user, body }, files: ["scripts/check-standard.mjs"], reviewers: [7],
  comments: [{ user, body: `Approve ${sha}` }],
};

test("approved prose and an exact owner sign-off pass only in their scope", () => {
  assert.deepEqual(checkEvidence({ ...base, files: ["docs/index.md"], comments: [] }), []);
  assert.deepEqual(checkEvidence(base), []);
  for (const comments of [[], [{ user: { id: 9 }, body: `Approve ${sha}` }], [{ user, body: `Approve ${"e".repeat(40)}` }],
    [...base.comments, { user, body: `Withdraw ${sha}` }]]) {
    assert.ok(checkEvidence({ ...base, comments }).length);
  }
  for (const changed of [body.replace(sha, "e".repeat(40)), body.replace("Describe the scope.", "<!-- example -->"), body.replace("development checks passed", "TODO")]) {
    assert.ok(checkEvidence({ ...base, pr: { ...base.pr, body: changed } }).length);
  }
});

test("an independent reviewer must approve the tested head when available", () => {
  const second = { ...base, reviewers: [7, 8] };
  const review = { user: { id: 8 }, state: "APPROVED", commit_id: sha };
  assert.ok(checkEvidence(second).length);
  assert.ok(checkEvidence({ ...second, reviews: [{ ...review, commit_id: "a".repeat(40) }] }).length);
  assert.ok(checkEvidence({ ...second, reviews: [review, { ...review, state: "DISMISSED" }] }).length);
  assert.deepEqual(checkEvidence({ ...second, reviews: [review] }), []);
});

test("normative and adoption PRs have separate evidence requirements", () => {
  const files = ["docs/spec/profiles.md"];
  assert.ok(checkEvidence({ ...base, files }).length);
  const pr = { ...base.pr, body: `${body}\n## Requirements\nDKBWS-LINK-002\n## Verification\nChecked fixture` };
  assert.deepEqual(checkEvidence({ ...base, pr, files: [...files, "CHANGELOG.md", "fixtures/a.md"] }), []);
  const adoption = { ...base, documentation: true, files: [".wiki-standard.yaml"] };
  assert.ok(checkEvidence(adoption).length);
  assert.deepEqual(checkEvidence({ ...adoption, pr: { ...pr, body: `${body}\n## Adoption\nv1.0.0 ${sha}` } }), []);
});

test("only dependency-only bot changes can rely on CI evidence and they still need approval", () => {
  const pr = { head: { sha }, user: { type: "Bot", login: "dependabot[bot]", id: 12 } };
  const input = { ...base, files: ["uv.lock"], pr };
  assert.ok(checkEvidence(input).length);
  const reviews = [{ user, state: "APPROVED", commit_id: sha }];
  assert.deepEqual(checkEvidence({ ...input, reviews }), []);
  assert.ok(checkEvidence({ ...input, reviews, files: ["uv.lock", "schema/item.json"] }).length);
});

test("Verify loads the gate from the trusted base before installing project dependencies", () => {
  const config = parse(readFileSync(new URL("../.github/workflows/verify.yml", import.meta.url), "utf8"));
  const steps = config.jobs.verify.steps;
  const index = steps.findIndex((step) => step.run?.includes("git show"));
  assert.ok(config.on.pull_request.types.includes("edited"));
  assert.ok(index >= 0 && index < steps.findIndex((step) => step.run === "npm ci"));
  assert.equal(steps[index].env.BASE_SHA, "${{ github.event.pull_request.base.sha }}");
  assert.ok(steps[index].run.includes("$BASE_SHA:scripts/check-pr-evidence.mjs"));
  assert.equal(steps[index].id, "review");
  assert.ok(steps.at(-1).if.includes("steps.review.outcome != 'success'"));
  assert.ok(steps.at(-1).run.includes("exit 1"));
});
