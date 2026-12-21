import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  cpSync,
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  realpathSync,
  readdirSync,
  rmSync,
  statSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { runInNewContext } from "node:vm";

import Ajv2020 from "ajv/dist/2020.js";
import { parseDocument } from "yaml";

import {
  buildFullProfileReport,
  ReceiptError,
  REQUIREMENT_PROOFS,
  selectedNotCheckedCapabilityIds,
} from "./full-profile-report.mjs";
import {
  listProfileIds,
  loadProfile,
  loadRequirementCatalogue,
  ProfileLoadError,
} from "./profile-catalogue.mjs";
import { checkProvenance } from "./check-provenance.mjs";
import { inspectOkfBundle, isDateTime, losslessExport } from "./okf-core.mjs";
import { initPlan, lifecycleDiff, plannedLayout, upgradePlan } from "./conformance-lifecycle.mjs";
import { STACK_FILES, STACK_REPORT_SCHEMA } from "./standard-stack.mjs";
import { outputRoute, publishLlms } from "./publish-llms.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CLI = path.join(ROOT, "scripts/conformance-cli.mjs");
const FULL_REPORT_CLI = path.join(ROOT, "scripts/full-profile-report.mjs");
const POSITIVE = path.join(ROOT, "fixtures/conforming/okf-v0.2");
const NEGATIVE_OKF = path.join(ROOT, "fixtures/nonconforming/okf-v0.2");
const GUIDANCE = path.join(ROOT, "fixtures/nonconforming/okf-guidance");
const NEGATIVE_MANIFEST = path.join(ROOT, "fixtures/nonconforming/manifest");
const NEGATIVE_WAIVER = path.join(ROOT, "fixtures/nonconforming/waiver");
const INVALID_CONSUMER_RECEIPT = path.join(ROOT, "fixtures/nonconforming/verification-receipt/consumer-summary.json");
const OLD_CONSUMER = path.join(ROOT, "fixtures/lifecycle/consumer-old");
const RC3_CONSUMER = path.join(ROOT, "fixtures/lifecycle/consumer-rc3");
const RC3_REVISION = "46183bc02c3d818f5aac962a4fbebc49b6ac9659";
const STARTER_PATH = path.join(ROOT, "starter/starter.yaml");
const LIFECYCLE_SCHEMA = JSON.parse(readFileSync(path.join(ROOT, "schema/lifecycle-plan-v1.json"), "utf8"));
const STACK_SCHEMA = JSON.parse(readFileSync(path.join(ROOT, "schema/standard-stack-report-v1.json"), "utf8"));
const MANIFEST_SCHEMA = JSON.parse(readFileSync(path.join(ROOT, "schema/manifest-v1.json"), "utf8"));
const OKF_SCHEMA_SOURCE = readFileSync(path.join(ROOT, "schema/okf-v0.2-frontmatter.json"), "utf8");
const REPORT_SCHEMA_SOURCE = readFileSync(path.join(ROOT, "schema/conformance-report-v1.json"), "utf8");
const RECEIPT_SCHEMA_SOURCE = readFileSync(path.join(ROOT, "schema/verification-receipt-v1.json"), "utf8");
const OKF_SCHEMA = JSON.parse(OKF_SCHEMA_SOURCE);
const REPORT_SCHEMA = JSON.parse(REPORT_SCHEMA_SOURCE);
const RECEIPT_SCHEMA = JSON.parse(RECEIPT_SCHEMA_SOURCE);
const FIXTURE_REVISION = spawnSync("git", ["rev-parse", "HEAD"], { cwd: ROOT, encoding: "utf8" }).stdout.trim();

function run(...args) {
  // Historical/source fixtures are explicitly offline. Live default selection
  // is tested below through an injected resolver, never by a network call.
  if (["diff", "upgrade", "init"].includes(args[0]) && !args.includes("--standard-revision")) {
    args.push("--standard-revision", FIXTURE_REVISION);
  }
  return spawnSync(process.execPath, [CLI, ...args], {
    cwd: ROOT,
    encoding: "utf8",
  });
}

function treeHash(root) {
  const hash = createHash("sha256");
  function visit(current) {
    const entries = readdirSync(current).sort();
    for (const entry of entries) {
      const full = path.join(current, entry);
      const relative = path.relative(root, full).split(path.sep).join("/");
      const stat = statSync(full);
      hash.update(relative);
      if (stat.isDirectory()) visit(full);
      else hash.update(readFileSync(full));
    }
  }
  visit(root);
  return hash.digest("hex");
}

function assertLifecycleSchemaShape(value) {
  for (const key of LIFECYCLE_SCHEMA.required) {
    assert.ok(key in value, `lifecycle output missing required field ${key}`);
  }
  const allowed = new Set(Object.keys(LIFECYCLE_SCHEMA.properties));
  for (const key of Object.keys(value)) {
    assert.ok(allowed.has(key), `lifecycle output has schema-unknown field ${key}`);
  }
  assert.equal(value.$schema, LIFECYCLE_SCHEMA.$id);
  assert.equal(value.readOnly, true);
  assert.equal(value.writesPerformed, false);
  const conditional = LIFECYCLE_SCHEMA.allOf.find((entry) => entry.if.properties.kind.const === value.kind);
  assert.ok(conditional, `schema has no branch for ${value.kind}`);
  for (const key of conditional.then.required) {
    assert.ok(key in value, `${value.kind} missing conditional field ${key}`);
  }
}

function withTemporaryRoot(callback) {
  const root = mkdtempSync(path.join(os.tmpdir(), "denchco-profile-test-"));
  try {
    mkdirSync(path.join(root, "profiles"), { recursive: true });
    return callback(root);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

function writeProfile(root, profileId, source) {
  writeFileSync(path.join(root, "profiles", `${profileId}.yaml`), source, "utf8");
}

function withCurrentLifecycleRelease(callback, { parentRevision = null } = {}) {
  const fixtureRoot = realpathSync(mkdtempSync(path.join(os.tmpdir(), "denchco-bootstrap-release-")));
  const releaseRoot = path.join(fixtureRoot, "standard");
  try {
    mkdirSync(releaseRoot);
    // The planner reads an immutable revision. Commit the current contract only in
    // a temporary repository so pre-commit verification exercises the new starter.
    for (const relativePath of [
      ".wiki-standard.yaml", "profiles", "starter", "prompts/instantiate-wiki.md", "schema/manifest-v1.json",
      "docs/spec/requirements.md", "scripts/conformance-cli.mjs",
      "scripts/conformance-lifecycle.mjs", "scripts/okf-core.mjs", "scripts/profile-catalogue.mjs", "scripts/standard-stack.mjs",
    ]) {
      const destination = path.join(releaseRoot, relativePath);
      mkdirSync(path.dirname(destination), { recursive: true });
      cpSync(path.join(ROOT, relativePath), destination, { recursive: true });
    }
    for (const args of [
      ["-c", "init.templateDir=", "init", "--quiet"],
      ...(parentRevision ? [
        ["fetch", "--quiet", "--no-tags", ROOT, parentRevision],
        ["update-ref", "HEAD", "FETCH_HEAD"],
      ] : []),
      ["add", "."],
      ["-c", "user.name=Bootstrap fixture", "-c", "user.email=fixture@example.invalid", "-c", "commit.gpgsign=false", "-c", "core.hooksPath=/dev/null", "commit", "--quiet", "-m", "Current bootstrap contract fixture"],
    ]) {
      const result = spawnSync("git", args, { cwd: releaseRoot, encoding: "utf8" });
      assert.equal(result.status, 0, result.stderr || result.stdout);
    }
    symlinkSync(path.join(ROOT, "node_modules"), path.join(releaseRoot, "node_modules"), "dir");
    const explicitRevision = spawnSync("git", ["rev-parse", "HEAD"], { cwd: releaseRoot, encoding: "utf8" }).stdout.trim();
    return callback({
      fixtureRoot,
      releaseRoot,
      runPlan: (...args) => spawnSync(process.execPath, [path.join(releaseRoot, "scripts/conformance-cli.mjs"), ...args, "--standard-revision", explicitRevision], {
        cwd: releaseRoot,
        encoding: "utf8",
      }),
    });
  } finally {
    rmSync(fixtureRoot, { recursive: true, force: true });
  }
}

function writePortableProject(root, { deviation = null, conceptBody = "# Fixture concept" } = {}) {
  mkdirSync(path.join(root, "knowledge"), { recursive: true });
  const deviations = deviation ? [deviation] : [];
  writeFileSync(path.join(root, ".wiki-standard.yaml"), [
    "schema: https://example.test/manifest-v1.json",
    "standard:",
    "  name: DenchCo Knowledge Base Wiki Standard",
    "  version: 0.1.0-candidate",
    "  source: local-test",
    "profile: portable-core",
    "okf_version: '0.2'",
    "roles:",
    "  okf_bundle: knowledge",
    "capabilities: {}",
    "deviations:",
    ...(deviations.length ? [
      `  - requirement: ${deviation.requirement}`,
      `    status: ${deviation.status}`,
      `    reason: ${deviation.reason}`,
      ...(deviation.authority ? [`    authority: ${deviation.authority}`] : []),
      ...(deviation.reviewed_at ? [`    reviewed_at: '${deviation.reviewed_at}'`] : []),
      ...(deviation.expires ? [`    expires: '${deviation.expires}'`] : []),
    ] : ["  []"]),
    "",
  ].join("\n"), "utf8");
  writeFileSync(path.join(root, "knowledge/index.md"), [
    "---",
    "okf_version: '0.2'",
    "---",
    "",
    "# Fixture index",
    "",
    "- [Concept](concept.md)",
    "",
  ].join("\n"), "utf8");
  writeFileSync(path.join(root, "knowledge/concept.md"), [
    "---",
    "type: Test Concept",
    "---",
    "",
    conceptBody,
    "",
  ].join("\n"), "utf8");
}

test("provenance preserves a filesystem-significant trailing-space repository root", () => {
  const fixtureRoot = mkdtempSync(path.join(os.tmpdir(), "denchco-provenance-path-"));
  try {
    const repositoryRoot = path.join(fixtureRoot, "repository ");
    const nested = path.join(repositoryRoot, "nested");
    mkdirSync(nested, { recursive: true });
    const initialized = spawnSync("git", ["init", "--quiet"], { cwd: repositoryRoot, encoding: "utf8" });
    assert.equal(initialized.status, 0, initialized.stderr);

    const report = checkProvenance({ root: repositoryRoot, mode: "distribution" });
    assert.equal(report.git.repositoryRoot, realpathSync(repositoryRoot));
    assert.match(report.git.repositoryRoot, /repository $/);
    assert.throws(
      () => checkProvenance({ root: nested, mode: "distribution" }),
      /does not equal Git root/,
    );
  } finally {
    rmSync(fixtureRoot, { recursive: true, force: true });
  }
});

function receiptFor(target, profile, results, options = {}) {
  return {
    $schema: RECEIPT_SCHEMA.$id,
    receiptVersion: "1.0",
    target: path.resolve(target),
    profile,
    evaluationDate: "2026-08-03",
    startedAt: "2026-08-03T10:00:00Z",
    completedAt: "2026-08-03T10:01:00Z",
    environment: {
      runtime: "node",
      runtimeVersion: process.version,
      platform: process.platform,
      architecture: process.arch,
    },
    canonicalMutation: options.canonicalMutation ?? {
      status: "pass",
      changedPaths: [],
      method: "fixture-tree-hash",
    },
    gates: options.gates ?? [{
      id: "fixture-suite",
      status: "pass",
      exitCode: 0,
      evidence: [{ id: "suite", kind: "command", description: "Fixture verification suite passed." }],
      // This synthetic suite explicitly asserts all named proofs unless a test
      // supplies a narrower list. Production receipt labels are never inferred.
      results: results.map(result => ({
        ...result,
        ...(REQUIREMENT_PROOFS[result.requirement] && !Object.hasOwn(result, "proofs")
          ? { proofs: [...REQUIREMENT_PROOFS[result.requirement]] } : {}),
      })),
    }],
    ...(options.provenance ? { provenance: options.provenance } : {}),
  };
}

test("the mobile title override retains the pinned renderer outside the site name", () => {
  const header = "partials/header.html";
  const readBody = (base) => readFileSync(path.join(ROOT, base, header), "utf8").replace(/^\{#-[\s\S]*?-#\}\r?\n/, "");
  const native = readBody(".venv/lib/python3.12/site-packages/zensical_ui/templates");
  const current = readBody("overrides");
  const siteName = /<div class="md-header__topic">[\s\S]*?<\/div>/;
  assert.match(native, siteName);
  assert.match(current, siteName);
  assert.equal(current.replace(siteName, ""), native.replace(siteName, ""));
});

test("canonical profiles resolve inheritance and align with the requirement catalogue", () => {
  const catalogue = loadRequirementCatalogue({ standardRoot: ROOT });
  const profileIds = listProfileIds({ standardRoot: ROOT });
  assert.deepEqual(profileIds, ["evidence-governed", "human-and-agent", "managed-full", "portable-core", "standard-production"]);

  const profiles = profileIds.map((profileId) => loadProfile(profileId, {
    standardRoot: ROOT,
    requirementIds: catalogue.ids,
  }));
  const portable = profiles.find((profile) => profile.id === "portable-core");
  const production = profiles.find((profile) => profile.id === "standard-production");
  const managed = profiles.find((profile) => profile.id === "managed-full");
  assert.ok(portable);
  assert.ok(production);
  assert.ok(managed);
  assert.deepEqual(
    production.requirements.slice(0, portable.requirements.length),
    portable.requirements,
    "a child profile must retain its parent's ordered requirements",
  );
  assert.ok(portable.requirements.includes("DKBWS-OKF-003"));
  assert.ok(production.requirements.includes("DKBWS-OKF-003"));
  assert.ok(production.requirements.includes("DKBWS-HUMAN-002"));
  assert.ok(production.requirements.includes("DKBWS-LINK-002"));
  assert.ok(production.requirements.includes("DKBWS-VERIFY-002"));
  assert.ok(production.requirements.includes("DKBWS-RUNTIME-002"));
  assert.equal(production.capabilities.local_service, "required");
  assert.deepEqual(
    production.sources.map((source) => source.path),
    [
      "profiles/portable-core.yaml",
      "profiles/evidence-governed.yaml",
      "profiles/human-and-agent.yaml",
      "profiles/standard-production.yaml",
    ],
  );
  assert.ok(managed.requirements.includes("DKBWS-RELEASE-001"));
  for (const profile of profiles) {
    assert.deepEqual(
      profile.requirements.filter((requirement) => !catalogue.ids.has(requirement)),
      [],
      `${profile.id} contains a requirement absent from ${catalogue.path}`,
    );
  }
});

test("profile resolution rejects missing, cyclic, invalid, and catalogue-unknown definitions with stable codes", () => {
  withTemporaryRoot((root) => {
    assert.throws(
      () => loadProfile("missing", { standardRoot: root }),
      (error) => error instanceof ProfileLoadError && error.code === "DKBWS-PROFILE-MISSING-001",
    );

    writeProfile(root, "alpha", [
      "id: alpha",
      "version: '1.0.0'",
      "extends: [beta]",
      "requires: [DKBWS-CORE-001]",
      "capabilities: {}",
      "",
    ].join("\n"));
    writeProfile(root, "beta", [
      "id: beta",
      "version: '1.0.0'",
      "extends: [alpha]",
      "requires: []",
      "capabilities: {}",
      "",
    ].join("\n"));
    assert.throws(
      () => loadProfile("alpha", { standardRoot: root }),
      (error) => error instanceof ProfileLoadError && error.code === "DKBWS-PROFILE-CYCLE-001",
    );

    writeProfile(root, "invalid", [
      "id: invalid",
      "version: '1.0.0'",
      "requires: [DKBWS-CORE-001]",
      "capabilities: []",
      "",
    ].join("\n"));
    assert.throws(
      () => loadProfile("invalid", { standardRoot: root }),
      (error) => error instanceof ProfileLoadError && error.code === "DKBWS-PROFILE-CAPABILITIES-001",
    );

    writeProfile(root, "unknown-requirement", [
      "id: unknown-requirement",
      "version: '1.0.0'",
      "requires: [DKBWS-FAKE-999]",
      "capabilities: {}",
      "",
    ].join("\n"));
    assert.throws(
      () => loadProfile("unknown-requirement", {
        standardRoot: root,
        requirementIds: new Set(["DKBWS-CORE-001"]),
      }),
      (error) => error instanceof ProfileLoadError && error.code === "DKBWS-PROFILE-REQUIREMENT-UNKNOWN-001",
    );
  });
});

test("an unknown declared profile produces a stable diagnostic and read-only safe fallback", () => {
  withTemporaryRoot((root) => {
    mkdirSync(path.join(root, "knowledge"), { recursive: true });
    writeFileSync(path.join(root, ".wiki-standard.yaml"), [
      "schema: https://example.test/manifest-v1.json",
      "standard:",
      "  name: DenchCo Knowledge Base Wiki Standard",
      "  version: 0.1.0-candidate",
      "  source: local-test",
      "profile: missing-profile",
      "okf_version: '0.2'",
      "roles:",
      "  okf_bundle: knowledge",
      "capabilities: {}",
      "deviations: []",
      "",
    ].join("\n"), "utf8");
    writeFileSync(path.join(root, "knowledge", "index.md"), "# Fixture index\n", "utf8");
    writeFileSync(path.join(root, "knowledge", "concept.md"), [
      "---",
      "type: Test Concept",
      "---",
      "",
      "# Fixture concept",
      "",
    ].join("\n"), "utf8");

    const before = treeHash(root);
    const result = run("validate", root, "--date", "2026-08-03", "--json");
    const after = treeHash(root);
    assert.equal(result.status, 1, result.stderr || result.stdout);
    assert.equal(after, before);
    const report = JSON.parse(result.stdout);
    assert.equal(report.manifest.valid, false);
    assert.deepEqual(report.requirementResults, []);
    assert.ok(report.diagnostics.some((item) => item.code === "DKBWS-PROFILE-MISSING-001"));
  });
});

test("standard-production requirement results come from the resolved profile chain", () => {
  const result = run("validate", ROOT, "--date", "2026-08-03", "--json");
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const report = JSON.parse(result.stdout);
  const requirements = new Map(report.requirementResults.map((item) => [item.requirement, item]));
  assert.equal(requirements.get("DKBWS-OKF-003")?.status, "pass");
  assert.equal(requirements.get("DKBWS-HUMAN-002")?.status, "not-checked");
  assert.equal(requirements.get("DKBWS-VERIFY-002")?.status, "not-checked");
  assert.match(requirements.get("DKBWS-VERIFY-002")?.reason ?? "", /complete profile verification pipeline/);

  const strict = run("validate", ROOT, "--date", "2026-08-03", "--json", "--strict");
  assert.equal(strict.status, 0, strict.stderr || strict.stdout);
  const strictReport = JSON.parse(strict.stdout);
  assert.equal(strictReport.diagnostics.some(item => item.code === "DKBWS-MANIFEST-ROLE-006"), false);
});

test("positive fixture validates as hard OKF v0.2 and preserves extension discovery", () => {
  const result = run("validate", POSITIVE, "--date", "2026-08-03", "--json");
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const report = JSON.parse(result.stdout);
  assert.equal(report.summary.errors, 0);
  assert.equal(report.okf.conformant, true);
  assert.equal(report.manifest.valid, true);
  assert.deepEqual(report.manifest.data.deviations[0], {
    requirement: "DKBWS-SEC-001",
    status: "waived",
    reason: "Fixture waiver used only to prove the lifecycle contract.",
    authority: "human:fixture-maintainer",
    reviewed_at: "2026-08-02",
  });
  assert.deepEqual(report.okf.bundles[0].unknownFieldsPreserved, ["x-denchco"]);
  assert.equal(report.okf.bundles[0].trust["human-reviewed"], 1);
  const security = report.requirementResults.find((item) => item.requirement === "DKBWS-SEC-001");
  assert.equal(security.status, "waived");
  assert.equal(security.subcontrols.length, 4);
  assert.ok(security.subcontrols.every((item) => item.status === "waived"));
});

test("waivers require authority and an ISO expiry or review state while pending remains valid", () => {
  const deviationSchema = MANIFEST_SCHEMA.properties.deviations.items;
  assert.ok(deviationSchema.properties.authority);
  assert.ok(deviationSchema.properties.reviewed_at);
  assert.deepEqual(deviationSchema.allOf[0].then.required, ["authority"]);
  assert.deepEqual(
    deviationSchema.allOf[0].then.anyOf.map((branch) => branch.required[0]),
    ["expires", "reviewed_at"],
  );

  const invalid = run("validate", NEGATIVE_WAIVER, "--date", "2026-08-03", "--json");
  assert.equal(invalid.status, 1);
  const report = JSON.parse(invalid.stdout);
  const codes = new Set(report.diagnostics.map((item) => item.code));
  for (const code of [
    "DKBWS-MANIFEST-DEVIATION-006",
    "DKBWS-MANIFEST-DEVIATION-009",
    "DKBWS-MANIFEST-DEVIATION-010",
    "DKBWS-MANIFEST-DEVIATION-011",
  ]) {
    assert.ok(codes.has(code), `missing ${code}: ${invalid.stdout}`);
  }
  const invalidSecurity = report.requirementResults.find((item) => item.requirement === "DKBWS-SEC-001");
  assert.equal(invalidSecurity.status, "not-checked", "an invalid waiver must not overlay the base result");

  const pending = run("validate", OLD_CONSUMER, "--date", "2026-08-03", "--json");
  assert.equal(pending.status, 0, pending.stderr || pending.stdout);
  const pendingReport = JSON.parse(pending.stdout);
  assert.equal(pendingReport.manifest.valid, true);
  assert.equal(pendingReport.manifest.data.deviations[0].status, "pending");
  assert.equal(pendingReport.manifest.data.deviations[0].authority, undefined);
  const pendingSecurity = pendingReport.requirementResults.find((item) => item.requirement === "DKBWS-SEC-001");
  assert.equal(pendingSecurity.status, "not-checked");
  assert.ok(pendingSecurity.subcontrols.every((item) => item.status === "not-checked"));
});

test("unconditional security cannot be marked inapplicable and deviations cannot satisfy a checked requirement", () => {
  withTemporaryRoot((root) => {
    writePortableProject(root, {
      deviation: {
        requirement: "DKBWS-SEC-001",
        status: "not-applicable",
        reason: "The isolated fixture has no retained source or credential boundary.",
      },
    });
    const notApplicable = run("validate", root, "--date", "2026-08-03", "--json");
    assert.equal(notApplicable.status, 1, notApplicable.stderr || notApplicable.stdout);
    const naReport = JSON.parse(notApplicable.stdout);
    const security = naReport.requirementResults.find((item) => item.requirement === "DKBWS-SEC-001");
    assert.ok(naReport.diagnostics.some(item => item.code === "DKBWS-MANIFEST-DEVIATION-014"));
    assert.equal(security.status, "not-checked");
    assert.ok(security.subcontrols.every((item) => item.status === "not-checked"));

    writePortableProject(root, {
      deviation: {
        requirement: "DKBWS-CORE-001",
        status: "deviates",
        reason: "The fixture deliberately refuses the otherwise passing portable-core control.",
      },
    });
    const deviates = run("validate", root, "--date", "2026-08-03", "--json");
    assert.equal(deviates.status, 1);
    const deviatesReport = JSON.parse(deviates.stdout);
    const core = deviatesReport.requirementResults.find((item) => item.requirement === "DKBWS-CORE-001");
    assert.equal(core.status, "fail");
    assert.match(core.reason, /does not satisfy/);
  });
});

test("CORE-001 performs an independent strict UTF-8 and portable-link role scan", () => {
  withTemporaryRoot((root) => {
    writePortableProject(root, { conceptBody: "# Fixture concept\n\n[Broken](missing.md)" });
    const result = run("validate", root, "--date", "2026-08-03", "--json");
    assert.equal(result.status, 1);
    const report = JSON.parse(result.stdout);
    assert.equal(report.okf.conformant, true, "OKF portability tolerates broken links");
    assert.equal(report.requirementResults.find((item) => item.requirement === "DKBWS-CORE-001").status, "fail");
    assert.ok(report.diagnostics.some((item) => item.code === "DKBWS-CORE-LINK-001"));
  });
});

test("lossless export retains unknown nested frontmatter and exact source bytes", () => {
  const result = run("export-okf", POSITIVE, "--date", "2026-08-03", "--compact");
  assert.equal(result.status, 0, result.stderr);
  const exported = JSON.parse(result.stdout);
  const concept = exported.bundles[0].files.find((file) => file.path === "concepts/customer-orders.md");
  assert.ok(concept);
  assert.deepEqual(concept.frontmatter["x-denchco"], {
    evidence_state: "applicable",
    nested: { preserve_me: true },
  });
  const original = readFileSync(path.join(POSITIVE, "knowledge/concepts/customer-orders.md"), "utf8");
  assert.equal(concept.raw, original);
  assert.equal(concept.sha256, createHash("sha256").update(original).digest("hex"));
});

test("validation is read-only", () => {
  const before = treeHash(POSITIVE);
  const result = run("validate", POSITIVE, "--date", "2026-08-03", "--json");
  const after = treeHash(POSITIVE);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.equal(after, before);
});

test("negative fixture produces stable structural diagnostic codes", () => {
  const result = run("validate", NEGATIVE_OKF, "--date", "2026-08-03", "--json");
  assert.equal(result.status, 1);
  const report = JSON.parse(result.stdout);
  const codes = new Set(report.diagnostics.map((item) => item.code));
  for (const code of [
    "OKF-INDEX-FRONTMATTER-002",
    "OKF-FRONTMATTER-001",
    "OKF-FRONTMATTER-003",
    "OKF-TYPE-001",
    "OKF-INDEX-FRONTMATTER-001",
    "OKF-LOG-DATE-002",
    "OKF-LOG-ORDER-001",
  ]) {
    assert.ok(codes.has(code), `missing ${code}: ${result.stdout}`);
  }
});

test("OKF soft guidance passes portability mode and fails DenchCo strict mode", () => {
  const portable = run("validate", GUIDANCE, "--date", "2026-08-03", "--json");
  assert.equal(portable.status, 0, portable.stderr || portable.stdout);
  const portableReport = JSON.parse(portable.stdout);
  assert.equal(portableReport.okf.conformant, true);
  assert.ok(portableReport.summary.warnings >= 5);

  const strict = run("validate", GUIDANCE, "--date", "2026-08-03", "--json", "--strict");
  assert.equal(strict.status, 1);
  assert.equal(JSON.parse(strict.stdout).summary.strictFailure, true);
});

test("Attested Computation runtime remains soft guidance and report schemas reject duplicate keys", () => {
  const ajv = new Ajv2020({ strict: false, allErrors: true, validateFormats: false });
  const validateOkf = ajv.compile(OKF_SCHEMA);
  assert.equal(validateOkf({ type: "Attested Computation" }), true, JSON.stringify(validateOkf.errors));
  assert.equal(OKF_SCHEMA.allOf, undefined, "runtime must not be a hard conditional schema requirement");

  for (const [name, source] of [
    ["conformance report", REPORT_SCHEMA_SOURCE],
    ["verification receipt", RECEIPT_SCHEMA_SOURCE],
  ]) {
    const parsed = parseDocument(source, { strict: true, uniqueKeys: true });
    assert.deepEqual(parsed.errors, [], `${name} schema contains duplicate JSON object keys`);
  }

  const narrow = run("validate", POSITIVE, "--date", "2026-08-03", "--json");
  assert.equal(narrow.status, 0, narrow.stderr || narrow.stdout);
  const validateReport = ajv.compile(REPORT_SCHEMA);
  assert.equal(validateReport(JSON.parse(narrow.stdout)), true, JSON.stringify(validateReport.errors));
  const validateReceipt = ajv.compile(RECEIPT_SCHEMA);
  const sample = receiptFor(POSITIVE, "portable-core", [] , { gates: [] });
  assert.equal(validateReceipt(sample), true, JSON.stringify(validateReceipt.errors));

  const validateManifest = ajv.compile(MANIFEST_SCHEMA);
  const liveResponseManifest = {
    schema: "https://example.test/manifest-v1.json",
    standard: { name: "DenchCo Knowledge Base Wiki Standard", version: "fixture", source: "local-test" },
    profile: "human-and-agent",
    okf_version: "0.2",
    roles: { okf_bundle: "knowledge" },
    capabilities: { development_response_links: "live-wiki", human_wiki_url: "docs/index.md" },
    deviations: [],
  };
  assert.equal(validateManifest(liveResponseManifest), false);
  assert.ok(validateManifest.errors.some((item) => item.instancePath === "/capabilities/human_wiki_url"));
  liveResponseManifest.capabilities.human_wiki_url = "http://127.0.0.1:8017/";
  assert.equal(validateManifest(liveResponseManifest), true, JSON.stringify(validateManifest.errors));
});

test("invalid DenchCo manifest is diagnosed independently from OKF", () => {
  const result = run("validate", NEGATIVE_MANIFEST, "--date", "2026-08-03", "--json");
  assert.equal(result.status, 1);
  const report = JSON.parse(result.stdout);
  const codes = new Set(report.diagnostics.map((item) => item.code));
  for (const code of [
    "DKBWS-MANIFEST-002",
    "DKBWS-MANIFEST-STANDARD-002",
    "DKBWS-MANIFEST-STANDARD-003",
    "DKBWS-MANIFEST-OKF-001",
    "DKBWS-MANIFEST-ROLE-003",
    "DKBWS-MANIFEST-ROLE-OKF-001",
    "DKBWS-MANIFEST-CAPABILITIES-001",
    "DKBWS-MANIFEST-DEVIATION-002",
  ]) {
    assert.ok(codes.has(code), `missing ${code}: ${result.stdout}`);
  }
  const bundleDiagnostics = report.diagnostics.filter((item) => (
    item.code.startsWith("OKF-BUNDLE-")
    || item.field === "roles.okf_bundle"
  ));
  assert.ok(bundleDiagnostics.length > 0);
  assert.ok(bundleDiagnostics.every((item) => item.requirement === "DKBWS-OKF-003"));
});

test("a bare OKF directory validates without pretending to be a DenchCo claim", () => {
  const result = run("validate", path.join(POSITIVE, "knowledge"), "--date", "2026-08-03", "--json");
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const report = JSON.parse(result.stdout);
  assert.equal(report.manifest.present, false);
  assert.equal(report.okf.conformant, true);
  assert.equal(report.summary.status, "partial");
});

test("invalid CLI usage has a distinct exit code", () => {
  const result = run("unknown-command");
  assert.equal(result.status, 2);
  assert.match(result.stderr, /Usage error/);
});

test("help and package scripts expose only lifecycle planning modes", () => {
  const help = run("--help");
  assert.equal(help.status, 0);
  assert.match(help.stdout, /diff \[target\]/);
  assert.match(help.stdout, /upgrade \[target\] --dry-run/);
  assert.match(help.stdout, /init \[target\] --dry-run/);
  assert.match(help.stdout, /no apply mode/i);
  assert.match(help.stdout, /--standard-revision/);
  assert.match(help.stdout, /--seed/);
  assert.match(help.stdout, /--blank/);
  assert.match(help.stdout, /--accent/);
  assert.match(help.stdout, /--wiki-url/);
  assert.match(help.stdout, /--deployment/);
  const pkg = JSON.parse(readFileSync(path.join(ROOT, "package.json"), "utf8"));
  assert.equal(pkg.scripts["conformance:diff"], "node scripts/conformance-cli.mjs diff");
  assert.match(pkg.scripts["conformance:upgrade-plan"], /upgrade --dry-run$/);
  assert.match(pkg.scripts["conformance:init-plan"], /init --dry-run$/);
});

test("subject-empty starter has an allowlisted, non-executable consumer boundary", () => {
  const source = readFileSync(STARTER_PATH, "utf8");
  const document = parseDocument(source, { prettyErrors: true, strict: true, uniqueKeys: true });
  assert.deepEqual(document.errors, []);
  const starter = document.toJS({ maxAliasCount: 100 });
  assert.equal(starter.standard_source, "https://github.com/denchco/knowledge-base-wiki-standard");
  assert.equal(starter.documentation, "https://denchco.github.io/knowledge-base-wiki-documentation/");
  assert.equal(starter.root_copy, "forbidden");
  assert.equal(starter.content_policy, "subject-specific-create-fresh");
  assert.equal(starter.deployment_policy, "consumer-owned");
  assert.equal(starter.bootstrap.invocation, "standard-repository-url-only");
  assert.equal(starter.bootstrap.first_question, "research-topic-seed-or-subject-empty-local-wiki");
  assert.deepEqual(starter.bootstrap.modes, ["research-topic-seed", "subject-empty-local"]);
  assert.equal(starter.bootstrap.defaults.profile, "standard-production");
  assert.equal(starter.bootstrap.defaults.accent_color, "#0b7285");
  assert.equal(starter.bootstrap.defaults.wiki_url, "auto-reserve-conflict-free-loopback");
  assert.equal(starter.bootstrap.defaults.local_service, "auto-select-platform-user-service-adapter");
  assert.equal(starter.bootstrap.defaults.deployment, "none");
  assert.equal(starter.bootstrap.defaults.authoring_policy, "denchco-asd-ste100-inspired-80-percent");
  assert.ok(starter.bootstrap.no_question_defaults.includes("pragmatic authoring policy"));
  assert.equal(starter.bootstrap.defaults.desktop_width, "wide");
  assert.ok(starter.bootstrap.no_question_defaults.includes("Wide desktop width"));
  assert.equal(JSON.parse(readFileSync(path.join(ROOT, "starter/templates/config/wiki-appearance.json.tmpl"), "utf8")).width, "wide");
  assert.equal(starter.executable_scope.apply_supported, false);
  assert.match(starter.executable_scope.portable_core, /pinned standard release/i);
  assert.match(starter.executable_scope.standard_production, /complete .* dependency closure/i);
  assert.match(starter.executable_scope.standard_production, /documentation-sync commands and verify:workspace are excluded/i);

  const targets = starter.entries.map((entry) => entry.target);
  assert.equal(new Set(targets).size, targets.length, "starter target paths must be unique");
  assert.equal(targets.some((target) => target.startsWith("docs/spec/")), false);
  assert.equal(targets.some((target) => target.startsWith("docs/conformance/")), false);
  assert.equal(targets.some((target) => /pages|deploy/i.test(target)), false);
  const claudeEntry = starter.entries.find((entry) => entry.target === "CLAUDE.md");
  assert.equal(claudeEntry?.classification, "render-template");
  assert.equal(claudeEntry?.always, true);
  assert.equal(claudeEntry?.template, "starter/templates/CLAUDE.md.tmpl");
  const authoringEntry = starter.entries.find((entry) => entry.target === "AUTHORING.md");
  assert.equal(authoringEntry?.classification, "render-template");
  assert.equal(authoringEntry?.always, true);
  assert.equal(authoringEntry?.role, "authoring_policy");
  assert.equal(authoringEntry?.template, "starter/templates/AUTHORING.md.tmpl");
  assert.ok(authoringEntry?.requirements.includes("DKBWS-PROMPT-001"));
  const authoringTemplate = readFileSync(path.join(ROOT, authoringEntry.template), "utf8");
  assert.match(authoringTemplate, /new original English Wiki prose/);
  assert.match(authoringTemplate, /not a computed score or a claim of ASD-STE100 compliance/);
  assert.match(authoringTemplate, /Keep quotations, code, commands, identifiers/);
  assert.match(authoringTemplate, /Preserve the exact canonical governing question/);
  assert.match(authoringTemplate, /do not measure compliance with this writing style/);
  assert.match(authoringTemplate, /Avoid bulk changes to existing prose unless the user requests them/);
  const projectStatusEntry = starter.entries.find((entry) => entry.target === "docs/project/status.md");
  assert.equal(projectStatusEntry?.classification, "render-template");
  assert.equal(projectStatusEntry?.always, true);
  const packageEntry = starter.entries.find((entry) => entry.target === "package.json");
  assert.match(packageEntry?.dependency_closure ?? "", /exclude Standard-maintainer sync:documentation:\* and verify:workspace/i);
  assert.ok(packageEntry?.requirements.includes("DKBWS-RUNTIME-002"));
  const serviceEntry = starter.entries.find((entry) => entry.target === "scripts/dev-service.mjs");
  assert.equal(serviceEntry?.classification, "adapt-from-release");
  assert.ok(serviceEntry?.requirements.includes("DKBWS-RUNTIME-002"));
  const serviceMarkerEntry = starter.entries.find((entry) => entry.target === "docs/assets/service-identity.json");
  assert.equal(serviceMarkerEntry?.classification, "render-template");
  assert.notEqual(serviceMarkerEntry?.always, true);
  assert.ok(serviceMarkerEntry?.requirements.includes("DKBWS-RUNTIME-002"));
  const licensingEntry = starter.entries.find((entry) => entry.target === "LICENSING.md");
  assert.equal(licensingEntry?.classification, "render-template");
  assert.equal(licensingEntry?.always, true);
  const headerEntry = starter.entries.find((entry) => entry.target === "overrides/partials/header.html");
  assert.equal(headerEntry?.classification, "render-template");
  assert.ok(headerEntry.requirements.includes("DKBWS-DESIGN-002"));
  const navigationEntry = starter.entries.find((entry) => entry.target === "overrides/partials/nav-item.html");
  assert.equal(navigationEntry?.classification, "render-template");
  assert.ok(navigationEntry?.requirements.includes("DKBWS-HUMAN-001"));
  assert.equal(navigationEntry?.requirements.includes("DKBWS-HUMAN-003"), false);
  const graphIndexEntry = starter.entries.find((entry) => entry.target === "docs/graph/index.md");
  assert.equal(graphIndexEntry?.classification, "render-template");
  const graphIndexTemplate = readFileSync(path.join(ROOT, graphIndexEntry.template), "utf8");
  assert.match(graphIndexTemplate, /generated discovery aids and are not evidence/);
  assert.match(graphIndexTemplate, /\[2D\]\(two-dimensional\.md\)/);
  assert.match(graphIndexTemplate, /\[3D\]\(three-dimensional\.md\)/);
  for (const [target, view] of [
    ["docs/graph/two-dimensional.md", "2d"],
    ["docs/graph/three-dimensional.md", "3d"],
  ]) {
    const graphEntry = starter.entries.find((entry) => entry.target === target);
    assert.equal(graphEntry?.classification, "render-template");
    const graphTemplate = readFileSync(path.join(ROOT, graphEntry.template), "utf8");
    assert.match(graphTemplate, /class="graph-shell"/);
    assert.match(graphTemplate, new RegExp(`data-graph-view="${view}"`));
    assert.doesNotMatch(graphTemplate, /class="kb-graph"/);
  }

  const forbiddenTemplateContent = /five-project|SRC-00[1-9]|candidate status|local-unpublished/i;
  for (const entry of starter.entries) {
    assert.ok(["render-template", "create-subject-content", "adapt-from-release"].includes(entry.classification));
    if (entry.classification === "render-template") {
      assert.match(entry.template, /^starter\/templates\//);
      const templatePath = path.join(ROOT, entry.template);
      assert.equal(existsSync(templatePath), true, `missing starter template ${entry.template}`);
      const template = readFileSync(templatePath, "utf8");
      if (["overrides/partials/header.html", "overrides/partials/nav-item.html"].includes(entry.target)) {
        assert.equal(template, readFileSync(path.join(ROOT, entry.target), "utf8"), "the native Jinja template must remain identical to the reference override");
      } else {
        assert.match(template, /\{\{[A-Z0-9_]+\}\}/, `${entry.template} needs an explicit placeholder`);
      }
      assert.doesNotMatch(template, forbiddenTemplateContent, `${entry.template} leaks standard/example content`);
    }
    if (entry.classification === "adapt-from-release") {
      assert.equal(entry.planning_only, true, `${entry.target} must not pretend to be an executable scaffold entry`);
      assert.match(entry.dependency_closure, /\S/);
    }
  }
});

test("the starter and snapshot cover reusable adapters without inheriting Standard-only settings", () => {
  const entries = parseDocument(readFileSync(STARTER_PATH, "utf8")).toJS().entries;
  const planned = new Set(entries.map(entry => entry.target));
  const { allowlist } = JSON.parse(readFileSync(path.join(ROOT, "sync/documentation-sync-contract-v1.json"), "utf8"));
  for (const file of ["scripts/serve-local-wiki.mjs", "scripts/publish-llms.mjs", "scripts/check-pr-evidence.mjs",
    "scripts/wiki-update-review.test.mjs", "scripts/check-graphify-assets.mjs",
    "scripts/full-profile-report.mjs", ".github/pull_request_template.md", ".github/workflows/dependency-review.yml"]) {
    assert.ok(planned.has(file), file);
  }
  for (const file of ["config/evidence-review.json", "scripts/check-evidence-review.mjs", "scripts/check-evidence-review.test.mjs",
    ".github/ISSUE_TEMPLATE/defect.yml", "scripts/sync-documentation-snapshot.mjs"]) {
    assert.ok(allowlist.includes(file), file);
    assert.ok(!planned.has(file), file);
  }
  for (const { source, template } of entries) {
    const file = source ?? template;
    if (!file) continue;
    assert.ok(existsSync(path.join(ROOT, file)), file);
    assert.ok(allowlist.includes(file) || (file.endsWith("/") && allowlist.some(item => item.startsWith(file))), file);
  }
});

test("each starter profile includes the adapters its scripts load and scopes hosted checks to production", () => {
  const starter = parseDocument(readFileSync(STARTER_PATH, "utf8")).toJS();
  const { ids } = loadRequirementCatalogue({ standardRoot: ROOT });
  for (const id of listProfileIds({ standardRoot: ROOT })) {
    const profile = loadProfile(id, { standardRoot: ROOT, requirementIds: ids });
    const entries = plannedLayout(profile, starter);
    const targets = new Set(entries.map(entry => entry.target));
    const production = profile.requirements.includes("DKBWS-VERIFY-001");
    const managed = profile.requirements.includes("DKBWS-RUNTIME-002");
    for (const file of [".github/workflows/verify.yml", ".github/workflows/dependency-review.yml",
      ".github/workflows/security-audit.yml", "scripts/check-pr-evidence.mjs", "scripts/test-setup-uv-download.mjs"]) {
      assert.equal(targets.has(file), production, id + " " + file);
    }
    assert.equal(targets.has("scripts/dev-service.mjs"), managed, id);
    if (profile.requirements.includes("DKBWS-HUMAN-004")) {
      assert.ok(targets.has("scripts/check-governing-question-repetitions.mjs"), id);
      assert.ok(targets.has("scripts/profile-catalogue.mjs"), id);
    }
    for (const { source } of entries) {
      if (!source || !/\.m?js$/.test(source)) continue;
      const body = readFileSync(path.join(ROOT, source), "utf8");
      for (const [, mode, dependency] of body.matchAll(/(\bfrom\s+|\bimport\()["'](\.\/[\w.-]+\.m?js)["']/g)) {
        // These two optional import() calls run only in managed preview mode.
        if (mode === "import(" && dependency === "./dev-service.mjs" && !managed
          && ["scripts/development-response-links.mjs", "scripts/publish-llms.mjs"].includes(source)) continue;
        const target = path.posix.join(path.posix.dirname(source), dependency);
        assert.ok(targets.has(target), [id, source, "imports", dependency].join(" "));
      }
    }
  }
});

test("every starter discovery link resolves to a planned Markdown page in both builds", () => {
  withTemporaryRoot(root => {
    const entries = parseDocument(readFileSync(STARTER_PATH, "utf8")).toJS().entries;
    for (const { target, template } of entries) {
      if (!template || !target.startsWith("docs/") || !(target.endsWith(".md") || target === "docs/llms.txt")) continue;
      const file = path.join(root, target);
      mkdirSync(path.dirname(file), { recursive: true });
      writeFileSync(file, readFileSync(path.join(ROOT, template), "utf8").replace(/\{\{\w+\}\}/g, "Fixture"));
      if (target === "docs/llms.txt") continue;
      for (const site of ["site", "site-local"]) {
        const directory = path.join(root, site, outputRoute(target.slice("docs/".length)));
        mkdirSync(directory, { recursive: true });
        writeFileSync(path.join(directory, "index.html"), '<head><link rel="canonical" href="https://example.test/wiki/"></head>');
      }
    }
    for (const siteDirectory of ["site", "site-local"]) {
      const { pages } = publishLlms(root, { siteDirectory });
      const discovery = readFileSync(path.join(root, siteDirectory, "llms.txt"), "utf8");
      const links = [...discovery.matchAll(/\[[^\]]+\]\(([^)]+\.md)\)/g)];
      assert.ok(links.length >= 4);
      for (const [, route] of links) assert.ok(pages.some(page => page.markdown === route), route);
    }
  });
});

function resolvedStackFixture(tag = "v0.1.0-rc.8") {
  const git = args => {
    const result = spawnSync("git", args, { cwd: ROOT, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  };
  const revision = git(["rev-parse", `${tag}^{commit}`]).trim();
  const source = "https://github.com/denchco/knowledge-base-wiki-standard";
  return {
    $schema: STACK_REPORT_SCHEMA, schemaVersion: "1.0", operation: "resolve", selection: "latest-verified-immutable",
    source, observedAt: "2026-10-26T00:00:00Z", readOnly: true, writesPerformed: false,
    currentVulnerabilityClearance: "not-checked",
    stack: {
      tag, revision,
      qualificationScope: "dated-release-verification",
      fileEvidenceScope: "selected-stack-files; full revision binds all release source",
      release: { id: 1, tag, publishedAt: "2026-10-23T00:00:00Z", url: `${source}/releases/tag/${tag}`, draft: false, immutable: true },
      qualification: { workflowPath: ".github/workflows/verify.yml", workflowId: 1, runId: 2, attempt: 1,
        event: "push", headBranch: "main", headSha: revision, status: "completed", conclusion: "success",
        updatedAt: "2026-10-23T00:00:00Z", url: `${source}/actions/runs/2` },
      files: STACK_FILES.map(relative => {
        const bytes = Buffer.from(git(["show", `${revision}:${relative}`]));
        return { path: relative, gitBlob: git(["rev-parse", `${revision}:${relative}`]).trim(),
          sha256: createHash("sha256").update(bytes).digest("hex"), bytes: bytes.length };
      }),
    },
  };
}

function runWithResolvedStack(args, resolution) {
  return spawnSync(process.execPath, ["--input-type=module", "-e", `
    import { run } from ${JSON.stringify(CLI)};
    process.exitCode = await run(${JSON.stringify(args)}, { resolveStandardStack: async () => (${JSON.stringify(resolution)}) });
  `], { cwd: ROOT, encoding: "utf8" });
}

test("offline lifecycle core refuses a missing verified default without falling back to checkout HEAD", () => {
  const target = path.join(os.tmpdir(), "denchco-no-implicit-head-wiki");
  for (const action of [
    () => initPlan({ target, dryRun: true }),
    () => lifecycleDiff({ target: OLD_CONSUMER }),
    () => upgradePlan({ target: OLD_CONSUMER, dryRun: true }),
  ]) assert.throws(action, /requires a resolved latest verified immutable Standard release/);
  assert.equal(existsSync(target), false);
});

test("default CLI init carries the resolver's exact release, lock evidence and tag without target mutation", () => {
  const resolution = resolvedStackFixture();
  const target = path.join(os.tmpdir(), "denchco-resolved-release-wiki");
  const result = runWithResolvedStack(["init", target, "--dry-run", "--blank", "--title", "Release fixture",
    "--accent", "#0b7285", "--wiki-url", "https://example.test/release/", "--profile", "portable-core", "--json"], resolution);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const plan = JSON.parse(result.stdout);
  assert.equal(plan.candidate.standard.revision, resolution.stack.revision);
  assert.equal(plan.input.standardReleaseTag, resolution.stack.tag);
  assert.equal(plan.proposedManifest.capabilities.standard_release_tag, resolution.stack.tag);
  assert.equal(plan.proposedManifest.standard.revision, resolution.stack.revision);
  assert.equal(plan.candidate.selection.bootstrapEligible, true);
  assert.equal(plan.candidate.selection.currentVulnerabilityClearance, "not-checked");
  assert.deepEqual(plan.candidate.selection.evidence.stack.files, resolution.stack.files);
  assert.equal(plan.summary.readyForRendering, true);
  const validate = new Ajv2020({ strict: true, strictRequired: false }).addSchema(STACK_SCHEMA).compile(LIFECYCLE_SCHEMA);
  assert.equal(validate(plan), true, JSON.stringify(validate.errors));
  const incompletePlan = structuredClone(plan);
  delete incompletePlan.candidate.selection.evidence.stack.release.publishedAt;
  assert.equal(validate(incompletePlan), false, "lifecycle schema must require complete embedded release evidence");
  assert.equal(existsSync(target), false);
});

test("a failed default resolver cannot produce a checkout-HEAD bootstrap plan", () => {
  const target = path.join(os.tmpdir(), "denchco-failed-resolver-wiki");
  const args = ["init", target, "--dry-run", "--blank", "--json"];
  const result = spawnSync(process.execPath, ["--input-type=module", "-e", `
    import { run } from ${JSON.stringify(CLI)};
    await run(${JSON.stringify(args)}, { resolveStandardStack: async () => { throw new Error("fixture resolver unavailable"); } });
  `], { cwd: ROOT, encoding: "utf8" });
  assert.notEqual(result.status, 0);
  assert.equal(result.stdout, "");
  assert.match(result.stderr, /fixture resolver unavailable/);
  assert.equal(existsSync(target), false);
});

test("default selection refuses stale qualification, mutable releases and mismatched lock evidence", () => {
  const resolution = resolvedStackFixture();
  const options = { target: path.join(os.tmpdir(), "denchco-rejected-release-wiki"), dryRun: true };
  for (const mutate of [
    report => { report.stack.release.immutable = false; },
    report => { report.stack.release.draft = true; },
    report => { report.stack.release.tag = "v0.1.0-rc.7"; },
    report => { report.stack.qualification.headSha = "f".repeat(40); },
    report => { report.stack.qualification.conclusion = "failure"; },
    report => { report.stack.qualification.event = "pull_request"; },
    report => { report.stack.qualification.workflowPath = ".github/workflows/unrelated.yml"; },
    report => { report.stack.files = report.stack.files.filter(item => item.path !== "uv.lock"); },
  ]) {
    const bad = structuredClone(resolution);
    mutate(bad);
    assert.throws(() => initPlan({ ...options, resolvedStack: bad }), /requires a resolved latest verified immutable/);
  }
  const staleLock = structuredClone(resolution);
  staleLock.stack.files.find(item => item.path === "package-lock.json").sha256 = "0".repeat(64);
  assert.throws(() => initPlan({ ...options, resolvedStack: staleLock }), /differs from selected immutable revision: package-lock.json/);
  const wrongSource = structuredClone(resolution);
  wrongSource.source = "https://github.com/another/standard";
  wrongSource.stack.release.url = `${wrongSource.source}/releases/tag/${wrongSource.stack.tag}`;
  wrongSource.stack.qualification.url = `${wrongSource.source}/actions/runs/${wrongSource.stack.qualification.runId}`;
  assert.throws(() => initPlan({ ...options, resolvedStack: wrongSource }), /source differs/);
  const absent = structuredClone(resolution);
  absent.stack.revision = absent.stack.qualification.headSha = "f".repeat(40);
  assert.throws(() => initPlan({ ...options, resolvedStack: absent }), /Fetch that exact immutable revision/);
  assert.equal(existsSync(options.target), false);
});

test("default selection refuses incomplete, undated or inconsistent release evidence before planning", () => {
  const resolution = resolvedStackFixture();
  const options = { target: path.join(os.tmpdir(), "denchco-incomplete-release-wiki"), dryRun: true };
  const missingFields = [
    ["$schema"], ["schemaVersion"], ["observedAt"], ["currentVulnerabilityClearance"],
    ["stack", "qualificationScope"], ["stack", "fileEvidenceScope"],
    ["stack", "release", "id"], ["stack", "release", "publishedAt"], ["stack", "release", "url"],
    ["stack", "qualification", "workflowId"], ["stack", "qualification", "runId"],
    ["stack", "qualification", "attempt"], ["stack", "qualification", "updatedAt"], ["stack", "qualification", "url"],
  ];
  for (const fields of missingFields) {
    const bad = structuredClone(resolution);
    const parent = fields.slice(0, -1).reduce((value, key) => value[key], bad);
    delete parent[fields.at(-1)];
    assert.throws(() => initPlan({ ...options, resolvedStack: bad }), /complete dated schema-valid evidence/, fields.join("."));
  }
  for (const mutate of [
    report => { report.observedAt = "2026-02-30T00:00:00Z"; },
    report => { report.stack.release.publishedAt = "2026-02-30T00:00:00Z"; },
    report => { report.stack.qualification.updatedAt = "2026-02-30T00:00:00Z"; },
    report => { report.observedAt = "2026-10-22T00:00:00Z"; },
    report => { report.stack.qualification.updatedAt = "2026-10-27T00:00:00Z"; },
    report => { report.stack.release.url = "https://github.com/another/standard/releases/tag/v0.1.0-rc.8"; },
    report => { report.stack.release.url = `${report.source}/releases/tag/v0.1.0-rc.7`; },
    report => { report.stack.qualification.url = "https://github.com/another/standard/actions/runs/2"; },
    report => { report.stack.qualification.url = `${report.source}/actions/runs/3`; },
    report => { report.stack.files[0] = { ...report.stack.files[1], bytes: 42 }; },
  ]) {
    const bad = structuredClone(resolution);
    mutate(bad);
    assert.throws(() => initPlan({ ...options, resolvedStack: bad }), /complete dated schema-valid evidence/);
  }
  assert.equal(existsSync(options.target), false);
});

test("explicit historical init stays offline and visibly ineligible for automatic bootstrap", () => {
  const target = path.join(os.tmpdir(), "denchco-explicit-historical-wiki");
  const plan = initPlan({ target, dryRun: true, standardRevision: "v0.1.0-rc.7", blank: true,
    title: "Historical review", accent: "#0b7285", wikiUrl: "https://example.test/historical/" });
  assert.equal(plan.candidate.selection.mode, "explicit-unverified");
  assert.equal(plan.candidate.selection.evidence, null);
  assert.equal(plan.candidate.selection.bootstrapEligible, false);
  assert.equal(plan.summary.readyForRendering, false);
  assert.equal(plan.proposedManifest.capabilities.standard_release_tag, "v0.1.0-rc.7");
  assert.equal(plan.candidate.standard.revision, resolvedStackFixture("v0.1.0-rc.7").stack.revision);
  assert.equal(plan.proposedManifest.standard.revision, plan.candidate.standard.revision);
  assert.equal(existsSync(target), false);
});

test("release planning preserves consumer extensions and deviations and refuses downgrade", () => {
  const fixture = mkdtempSync(path.join(os.tmpdir(), "denchco-release-preservation-"));
  try {
    cpSync(POSITIVE, fixture, { recursive: true });
    const manifestPath = path.join(fixture, ".wiki-standard.yaml");
    const manifest = parseDocument(readFileSync(manifestPath, "utf8")).toJS();
    const latest = resolvedStackFixture();
    manifest.standard.revision = latest.stack.revision;
    manifest.capabilities.standard_release_tag = latest.stack.tag;
    manifest.capabilities.local_extension = { retain: ["approved", "exact"] };
    manifest.roles.local_record = "knowledge/local.md";
    writeFileSync(manifestPath, JSON.stringify(manifest));
    const before = treeHash(fixture);
    const plan = initPlan({ target: fixture, dryRun: true, resolvedStack: latest });
    assert.deepEqual(plan.proposedManifest.deviations, manifest.deviations);
    assert.deepEqual(plan.proposedManifest.capabilities.local_extension, manifest.capabilities.local_extension);
    assert.equal(plan.proposedManifest.roles.local_record, manifest.roles.local_record);
    assert.equal(plan.proposedManifest.roles.human_wiki, manifest.roles.human_wiki);
    const downgrade = lifecycleDiff({ target: fixture, resolvedStack: resolvedStackFixture("v0.1.0-rc.7") });
    assert.equal(downgrade.summary.revisionState, "consumer-newer");
    assert(downgrade.changes.some(change => change.id === "standard-revision-review" && change.blocking));
    assert.equal(downgrade.summary.safeToPlanUpgrade, false);
    const mismatched = structuredClone(manifest);
    mismatched.capabilities.standard_release_tag = "v0.1.0-rc.7";
    writeFileSync(manifestPath, JSON.stringify(mismatched));
    const mismatch = lifecycleDiff({ target: fixture, resolvedStack: latest });
    assert(mismatch.changes.some(change => change.id === "standard-release-tag-review" && change.blocking));
    writeFileSync(manifestPath, JSON.stringify(manifest));
    assert.equal(treeHash(fixture), before);
  } finally { rmSync(fixture, { recursive: true, force: true }); }
});

test("lifecycle diff compares the consumer version and selected profile without writing", () => {
  const before = treeHash(OLD_CONSUMER);
  const result = run("diff", OLD_CONSUMER, "--date", "2026-08-03", "--json");
  const after = treeHash(OLD_CONSUMER);
  assert.equal(result.status, 1, result.stderr || result.stdout);
  assert.equal(after, before);
  const diff = JSON.parse(result.stdout);
  assertLifecycleSchemaShape(diff);
  assert.equal(diff.kind, "lifecycle-diff");
  assert.equal(diff.readOnly, true);
  assert.equal(diff.writesPerformed, false);
  assert.equal(diff.summary.versionState, "candidate-newer");
  assert.equal(diff.summary.revisionState, "missing");
  assert.equal(diff.summary.blocking, 1);
  assert.equal(diff.summary.safeToPlanUpgrade, false);
  assert.ok(diff.requirements.some((item) => item.id === "DKBWS-OKF-001"));
  assert.deepEqual(
    diff.changes.map((change) => [change.id, change.path, change.current, change.proposed]),
    [
      ["standard-version-update", "/standard/version", "0.0.9", "0.1.0-candidate"],
      ["standard-revision-missing", "/standard/revision", null, diff.candidate.standard.revision],
    ],
  );
  const headManifest = spawnSync("git", ["show", `${diff.candidate.standard.revision}:.wiki-standard.yaml`], {
    cwd: ROOT,
    encoding: "utf8",
  });
  assert.equal(headManifest.status, 0, headManifest.stderr);
  assert.equal(diff.candidate.manifest.sha256, createHash("sha256").update(headManifest.stdout).digest("hex"));
});

test("navigation preserves the pinned renderer template outside status and current-page annotations", () => {
  const upstream = readFileSync(path.join(ROOT, ".venv/lib/python3.12/site-packages/zensical_ui/templates/partials/nav-item.html"), "utf8");
  const withoutNotice = (source) => source.replace(/^\{#-[\s\S]*?-#\}\r?\n/, "");
  let expected = withoutNotice(upstream);
  const statusMacro = /\{% macro render_status\(nav_item, type\) %\}[\s\S]*?\{% endmacro %\}\n/;
  assert.match(expected, statusMacro);
  expected = expected.replace(statusMacro, "");
  for (const [condition, argument] of [
    ["nav_item.meta and nav_item.encrypted", '"encrypted"'],
    ["nav_item.meta and nav_item.meta.status", "nav_item.meta.status"],
  ]) {
    const output = `  {% if ${condition} %}\n    {{ render_status(nav_item, ${argument}) }}\n  {% endif %}\n`;
    assert.equal(expected.split(output).length, 2, `pinned renderer must contain exactly one ${condition} block`);
    expected = expected.replace(output, "");
  }
  for (const [anchor, annotation] of [
    ['<a href="{{ index.url | url }}" class="md-nav__link {{ class }}"', '{% if index.active %} aria-current="page"{% endif %}'],
    ['<a href="{{ nav_item.url | url }}" class="md-nav__link md-nav__link--active"', ' aria-current="page"'],
  ]) {
    assert.equal(expected.split(anchor).length, 2, "Exactly one upstream anchor maps to each current-page annotation");
    expected = expected.replace(anchor, anchor + annotation);
  }
  assert.equal(withoutNotice(readFileSync(path.join(ROOT, "overrides/partials/nav-item.html"), "utf8")), expected);
});

test("lifecycle diff compares equal version labels by immutable revision and requirement IDs", () => {
  const before = treeHash(RC3_CONSUMER);
  const result = run("diff", RC3_CONSUMER, "--date", "2026-08-04", "--json");
  const after = treeHash(RC3_CONSUMER);
  assert.equal(result.status, 1, result.stderr || result.stdout);
  assert.equal(after, before);
  const diff = JSON.parse(result.stdout);
  assertLifecycleSchemaShape(diff);
  assert.equal(diff.summary.versionState, "same");
  assert.equal(diff.summary.revisionState, "candidate-newer");
  assert.equal(diff.summary.safeToPlanUpgrade, false);
  assert.match(diff.consumer.resolvedRevision, /^[0-9a-f]{40}$/);
  assert.ok(diff.consumer.pinnedProfileRequirements.includes("DKBWS-HUMAN-002"));
  assert.equal(diff.consumer.pinnedProfileRequirements.includes("DKBWS-RUNTIME-002"), false);
  assert.ok(diff.changes.some((change) => change.id === "standard-revision-review" && change.blocking));
  assert.ok(diff.changes.some((change) => (
    change.id === "requirement-introduced-DKBWS-RUNTIME-002"
    && change.proposed === "DKBWS-RUNTIME-002"
    && change.blocking
  )));
  assert.equal(
    diff.requirements.find((item) => item.id === "DKBWS-RUNTIME-002")?.introducedSinceConsumerRevision,
    true,
  );
});

test("lifecycle retirement preserves released requirements and requires a read-only migration review", () => {
  const historicalRevision = spawnSync("git", ["rev-parse", "v0.1.0-rc.5^{commit}"], {
    cwd: ROOT,
    encoding: "utf8",
  });
  assert.equal(historicalRevision.status, 0, historicalRevision.stderr);
  const revision = historicalRevision.stdout.trim();
  withCurrentLifecycleRelease(({ fixtureRoot, runPlan }) => {
    const consumer = path.join(fixtureRoot, "consumer");
    cpSync(RC3_CONSUMER, consumer, { recursive: true });
    const manifestPath = path.join(consumer, ".wiki-standard.yaml");
    writeFileSync(manifestPath, readFileSync(manifestPath, "utf8")
      .replace(RC3_REVISION, revision));
    const before = treeHash(consumer);
    const result = runPlan("diff", consumer, "--json");
    assert.equal(result.status, 1, result.stderr || result.stdout);
    const diff = JSON.parse(result.stdout);
    assertLifecycleSchemaShape(diff);
    assert.equal(diff.summary.revisionState, "candidate-newer");
    assert.equal(diff.consumer.resolvedRevision, revision);
    assert.ok(diff.consumer.pinnedProfileRequirements.includes("DKBWS-HUMAN-003"));
    assert.equal(diff.candidate.profile.requirements.includes("DKBWS-HUMAN-003"), false);
    assert.equal(diff.requirements.some((item) => item.id === "DKBWS-HUMAN-003"), false);
    assert.ok(diff.changes.some((change) => (
      change.id === "requirement-removed-DKBWS-HUMAN-003"
      && change.current === "DKBWS-HUMAN-003"
      && change.proposed === null
      && change.blocking
      && !change.automatic
    )));
    assert.equal(treeHash(consumer), before);
  }, { parentRevision: revision });
});

test("the current lifecycle catalogue introduces managed preview and live response links after rc.3", () => {
  const catalogue = loadRequirementCatalogue({ standardRoot: ROOT });
  const current = loadProfile("standard-production", {
    standardRoot: ROOT,
    requirementIds: catalogue.ids,
  });
  const readRc3Source = (relativePath) => {
    const result = spawnSync("git", ["show", `v0.1.0-rc.3:${relativePath}`], {
      cwd: ROOT,
      encoding: "utf8",
    });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  };
  const rc3Catalogue = loadRequirementCatalogue({ standardRoot: ROOT, readSource: readRc3Source });
  const rc3 = loadProfile("standard-production", {
    standardRoot: ROOT,
    readSource: readRc3Source,
    requirementIds: rc3Catalogue.ids,
  });
  const introduced = current.requirements.filter((requirement) => !rc3.requirements.includes(requirement));
  assert.ok(introduced.includes("DKBWS-RUNTIME-002"));
  assert.ok(introduced.includes("DKBWS-PROMPT-002"));
  assert.equal(current.capabilities.development_response_links, "live-wiki");
});

test("lifecycle revision comparison distinguishes the same commit from an unresolved pin", () => {
  const fixtureRoot = mkdtempSync(path.join(os.tmpdir(), "denchco-revision-diff-"));
  try {
    const same = path.join(fixtureRoot, "same");
    const unresolved = path.join(fixtureRoot, "unresolved");
    cpSync(RC3_CONSUMER, same, { recursive: true });
    cpSync(RC3_CONSUMER, unresolved, { recursive: true });
    const head = spawnSync("git", ["rev-parse", "HEAD"], { cwd: ROOT, encoding: "utf8" }).stdout.trim();

    const sameManifest = path.join(same, ".wiki-standard.yaml");
    writeFileSync(
      sameManifest,
      readFileSync(sameManifest, "utf8").replace(RC3_REVISION, head).replace("  graphify: true", [
        "  graphify: true", "  local_service: fixture", "  standard_change_intake: true",
        "  source_citation_style: numeric-superscript", "  development_response_links: live-wiki",
        "  human_wiki_url: https://example.test/",
      ].join("\n")),
      "utf8",
    );
    const sameResult = run("diff", same, "--json");
    assert.equal(sameResult.status, 0, sameResult.stderr || sameResult.stdout);
    const sameDiff = JSON.parse(sameResult.stdout);
    assert.equal(sameDiff.summary.revisionState, "same");
    assert.equal(sameDiff.changes.some((change) => change.id.startsWith("standard-revision")), false);

    const unresolvedManifest = path.join(unresolved, ".wiki-standard.yaml");
    writeFileSync(
      unresolvedManifest,
      readFileSync(unresolvedManifest, "utf8").replace(RC3_REVISION, "f".repeat(40)),
      "utf8",
    );
    const unresolvedResult = run("diff", unresolved, "--json");
    assert.equal(unresolvedResult.status, 1, unresolvedResult.stderr || unresolvedResult.stdout);
    const unresolvedDiff = JSON.parse(unresolvedResult.stdout);
    assert.equal(unresolvedDiff.summary.revisionState, "unresolved");
    assert.ok(unresolvedDiff.changes.some((change) => change.id === "standard-revision-unresolved" && change.blocking));
  } finally {
    rmSync(fixtureRoot, { recursive: true, force: true });
  }
});

test("lifecycle diff never plans a version update across Standard sources", () => {
  const fixtureRoot = mkdtempSync(path.join(os.tmpdir(), "denchco-source-diff-"));
  try {
    const consumer = path.join(fixtureRoot, "consumer");
    cpSync(OLD_CONSUMER, consumer, { recursive: true });
    const manifestPath = path.join(consumer, ".wiki-standard.yaml");
    writeFileSync(
      manifestPath,
      readFileSync(manifestPath, "utf8").replace(
        "https://github.com/denchco/knowledge-base-wiki-standard",
        "https://example.invalid/different-standard",
      ),
      "utf8",
    );
    const result = run("diff", consumer, "--json");
    assert.equal(result.status, 1, result.stderr || result.stdout);
    const diff = JSON.parse(result.stdout);
    assert.equal(diff.summary.revisionState, "not-compared");
    assert.ok(diff.changes.some((change) => change.id === "standard-source-review" && change.blocking));
    assert.equal(diff.changes.some((change) => change.id === "standard-version-update"), false);
  } finally {
    rmSync(fixtureRoot, { recursive: true, force: true });
  }
});

test("lifecycle comparison blocks revision expressions and mismatched capability values", () => {
  withTemporaryRoot(root => {
    cpSync(RC3_CONSUMER, root, { recursive: true });
    const file = path.join(root, ".wiki-standard.yaml");
    const manifest = parseDocument(readFileSync(file, "utf8")).toJS();
    for (const revision of ["HEAD^", FIXTURE_REVISION.slice(0, 9), "v0.1.0-rc.3"]) {
      manifest.standard.revision = revision;
      manifest.capabilities.graphify = false;
      manifest.capabilities.human_renderer = "other";
      writeFileSync(file, JSON.stringify(manifest));
      const diff = lifecycleDiff({ target: root, standardRevision: FIXTURE_REVISION });
      assert.equal(diff.consumer.resolvedRevision, null);
      assert.equal(diff.summary.revisionState, "unresolved");
      assert.equal(diff.summary.safeToPlanUpgrade, false);
      for (const id of ["standard-revision-unresolved", "mismatched-capability-graphify", "mismatched-capability-human_renderer"]) {
        assert.ok(diff.changes.some(item => item.id === id && item.blocking), id);
      }
    }
  });
});

test("production template and release plan agree on every required capability and immutable pin", () => {
  const plan = initPlan({ target: path.join(os.tmpdir(), "conformance-production-template"), dryRun: true,
    standardRevision: "v0.1.0-rc.21", wikiUrl: "https://example.test/", blank: true });
  const { standard, profile, capabilities } = plan.proposedManifest;
  const values = {
    STANDARD_VERSION: standard.version, STANDARD_REVISION: standard.revision,
    STANDARD_RELEASE_TAG: capabilities.standard_release_tag, PROFILE: profile,
    GOVERNING_QUESTION_ROLE_BLOCK_OR_EMPTY: "", GOVERNING_QUESTION_CAPABILITY_BLOCK_OR_FALSE: "",
    WIKI_URL: capabilities.human_wiki_url, LOCAL_SERVICE_ADAPTER: "fixture",
    DEPLOYMENT_ADAPTER_OR_NONE: "false", CONDITIONAL_DEVIATIONS_OR_EMPTY: "[]",
  };
  const rendered = readFileSync(path.join(ROOT, "starter/templates/wiki-standard.yaml.tmpl"), "utf8")
    .replace(/\{\{(\w+)\}\}/g, (_, name) => {
      assert.ok(Object.hasOwn(values, name), name);
      return values[name];
    });
  const manifest = parseDocument(rendered).toJS();
  assert.equal(new Ajv2020({ strict: false }).compile(MANIFEST_SCHEMA)(manifest), true);
  assert.deepEqual(manifest.standard, standard);
  assert.deepEqual(manifest.capabilities, { ...capabilities, local_service: "fixture" });
  assert.deepEqual(manifest.roles, plan.proposedManifest.roles);
});

test("Portable Core excludes managed service, Graphify and design adapter tooling", () => {
  withCurrentLifecycleRelease(({ fixtureRoot, runPlan }) => {
    for (const profile of ["portable-core", "evidence-governed", "standard-production"]) {
      const result = runPlan("init", path.join(fixtureRoot, profile), "--dry-run", "--profile", profile, "--blank", "--json");
      assert.equal(result.status, 0, result.stderr);
      const plan = JSON.parse(result.stdout);
      const production = profile === "standard-production";
      assert.equal(plan.automaticResolutions.some(item => item.includes("loopback")), production);
      for (const file of ["docs/assets/service-identity.json", "scripts/graphify-update.py", "tools/design-md/", "scripts/design-validator.mjs"]) {
        assert.equal(plan.layout.some(entry => entry.path === file), production, file);
      }
      if (!production) {
        assert.equal(plan.layout.find(entry => entry.role === "manifest").manifestSource, "proposedManifest");
        assert.equal(plan.proposedManifest.capabilities.graphify, undefined);
      }
    }
  });
});

test("upgrade requires dry-run and emits a guarded review plan rather than applying", () => {
  const unsafe = run("upgrade", OLD_CONSUMER, "--json");
  assert.equal(unsafe.status, 2);
  assert.match(unsafe.stderr, /requires --dry-run/);

  const before = treeHash(OLD_CONSUMER);
  const result = run("upgrade", OLD_CONSUMER, "--dry-run", "--date", "2026-08-03", "--json");
  const after = treeHash(OLD_CONSUMER);
  assert.equal(result.status, 1, result.stderr || result.stdout);
  assert.equal(after, before);
  const plan = JSON.parse(result.stdout);
  assertLifecycleSchemaShape(plan);
  assert.equal(plan.kind, "upgrade-plan");
  assert.equal(plan.dryRun, true);
  assert.equal(plan.applySupported, false);
  assert.equal(plan.writesPerformed, false);
  assert.match(plan.consumer.manifestSha256, /^[a-f0-9]{64}$/);
  assert.deepEqual(plan.patchPlan.operations.map((operation) => operation.op), ["test", "replace"]);
  assert.ok(plan.patchPlan.preserved.includes("/deviations"));
  assert.ok(plan.patchPlan.preserved.includes("unknown OKF concept fields"));
  assert.equal(plan.summary.blocking, 1);
  assert.equal(plan.summary.readyForHumanReview, false);
});

test("init requires dry-run and plans an absent target without creating it", () => {
  const target = path.join(ROOT, "fixtures/lifecycle/not-created-by-dry-run");
  assert.equal(existsSync(target), false, "test target must remain absent");
  const unsafe = run("init", target, "--profile", "portable-core", "--json");
  assert.equal(unsafe.status, 2);
  assert.match(unsafe.stderr, /requires --dry-run/);

  const result = run(
    "init",
    target,
    "--dry-run",
    "--profile",
    "portable-core",
    "--seed",
    "A bounded research brief supplied by the user",
    "--title",
    "Planned Wiki",
    "--topic",
    "A bounded reader task for a known audience",
    "--accent",
    "#0b7285",
    "--standard-revision",
    "v0.1.0-rc.1",
    "--wiki-url",
    "https://example.test/planned-wiki/",
    "--deployment",
    "none",
    "--json",
  );
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.equal(existsSync(target), false, "init plan must not create the target");
  const plan = JSON.parse(result.stdout);
  assertLifecycleSchemaShape(plan);
  assert.equal(plan.kind, "init-plan");
  assert.equal(plan.writesPerformed, false);
  assert.equal(plan.applySupported, false);
  assert.equal(plan.targetState.type, "absent");
  assert.equal(plan.proposedManifest.profile, "portable-core");
  assert.equal(plan.proposedManifest.standard.source, "https://github.com/denchco/knowledge-base-wiki-standard");
  const resolvedRc1 = spawnSync("git", ["rev-parse", "--verify", "v0.1.0-rc.1^{commit}"], {
    cwd: ROOT,
    encoding: "utf8",
  }).stdout.trim();
  assert.match(resolvedRc1, /^[0-9a-f]{40}$/);
  assert.equal(plan.proposedManifest.standard.revision, resolvedRc1);
  assert.equal(plan.input.standardRevision, resolvedRc1);
  assert.equal(plan.proposedManifest.roles.okf_bundle, "knowledge");
  assert.equal(plan.input.wikiUrl, "https://example.test/planned-wiki/");
  assert.equal(plan.input.deployment, "none");
  assert.equal(plan.input.startingPoint, "research-topic-seed");
  assert.equal(plan.input.accent, "#0b7285");
  assert.equal(plan.clarificationProtocol.nextQuestion, null);
  assert.equal(plan.automaticResolutions.length, 1);
  assert.match(plan.automaticResolutions[0], /inspect the supplied research seed/);
  assert.equal(plan.summary.readyForRendering, false);
  assert.ok(plan.layout.some((entry) => entry.path === "knowledge/index.md" && entry.classification === "render-template"));
  assert.equal(plan.layout.some((entry) => entry.path === "CLAUDE.md"), false, "the rc.1 plan must use the starter pinned at rc.1");
  assert.equal(plan.layout.some((entry) => entry.path === "docs/project/status.md"), false, "the rc.1 plan must not leak current HEAD starter entries");
  assert.equal(plan.layout.some((entry) => entry.path === "AUTHORING.md"), false, "the rc.1 plan must not acquire a later authoring policy");
  assert.equal(plan.proposedManifest.roles.authoring_policy, undefined, "role declarations must also respect the pinned starter");
  assert.equal(plan.candidate.starter.bootstrap?.defaults?.authoring_policy, undefined);
  assert.equal(plan.candidate.starter.rootCopy, "forbidden");
  assert.equal(plan.candidate.starter.deploymentPolicy, "consumer-owned");
  assert.equal(plan.candidate.starter.executableScope.apply_supported, false);
  assert.match(plan.safety.standardContent, /reference-only/i);
  assert.ok(plan.stages.some((stage) => stage.id === "okf"));
  assert.equal(plan.stages.some((stage) => stage.id === "provenance"), false);
  assert.equal(plan.stages.some((stage) => stage.id === "human-llm"), false);
  assert.equal(plan.stages.some((stage) => stage.id === "graph-runtime"), false);
});

test("current init plans propagate the authoring policy for every profile without a prose score", () => {
  withCurrentLifecycleRelease(({ fixtureRoot, runPlan }) => {
    for (const profile of listProfileIds({ standardRoot: ROOT })) {
      const target = path.join(fixtureRoot, `new-${profile}`);
      const result = runPlan("init", target, "--dry-run", "--profile", profile, "--blank", "--title", "Policy fixture", "--accent", "#0b7285", "--wiki-url", "https://example.test/policy/", "--json");
      assert.equal(result.status, 0, result.stderr || result.stdout);
      const plan = JSON.parse(result.stdout);
      assertLifecycleSchemaShape(plan);
      assert.equal(plan.proposedManifest.roles.authoring_policy, "AUTHORING.md", profile);
      assert.deepEqual(plan.layout.find((entry) => entry.path === "AUTHORING.md"), {
        path: "AUTHORING.md",
        role: "authoring_policy",
        requirements: ["DKBWS-PROMPT-001"],
        classification: "render-template",
        template: "starter/templates/AUTHORING.md.tmpl",
        action: "propose-render",
        collision: false,
      }, profile);
      assert.equal(plan.candidate.starter.bootstrap.defaults.authoring_policy, "denchco-asd-ste100-inspired-80-percent");
      assert.equal(plan.summary.readyForRendering, false, "explicit development fixtures cannot authorize automatic production bootstrap");
      assert.equal(plan.candidate.selection.mode, "explicit-unverified");
      assert.equal(existsSync(target), false, "policy planning must not write a Wiki or assert prose compliance");
      assert.equal(plan.proposedManifest.capabilities.authoring_style, undefined, "the bootstrap default is not a linguistic conformance capability");
    }
  });
});

test("current init plans preserve an existing custom authoring policy byte for byte", () => {
  withCurrentLifecycleRelease(({ fixtureRoot, runPlan }) => {
    const target = path.join(fixtureRoot, "existing-wiki");
    mkdirSync(target);
    const customPolicy = "# Local authoring policy\n\nPreserve approved wording: ‘SomeAPI_v2 SHALL retain exact identifiers.’\n\n```sh\nprintf '%s' Keep_Exact\n```\n";
    writeFileSync(path.join(target, "AUTHORING.md"), customPolicy, "utf8");
    const before = treeHash(target);
    const result = runPlan("init", target, "--dry-run", "--profile", "portable-core", "--blank", "--title", "Existing policy fixture", "--accent", "#0b7285", "--json");
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const plan = JSON.parse(result.stdout);
    assert.ok(plan.safety.collisions.includes("AUTHORING.md"));
    assert.equal(plan.layout.find((entry) => entry.path === "AUTHORING.md")?.action, "preserve-and-review");
    assert.equal(treeHash(target), before);
    assert.equal(readFileSync(path.join(target, "AUTHORING.md"), "utf8"), customPolicy);
  });
});

test("current init plans retain an existing authoring policy role at a custom path", () => {
  withCurrentLifecycleRelease(({ fixtureRoot, runPlan }) => {
    const target = path.join(fixtureRoot, "custom-policy-wiki");
    cpSync(POSITIVE, target, { recursive: true });
    mkdirSync(path.join(target, "policies"));
    writeFileSync(path.join(target, "policies/STYLE.md"), "# Existing policy\n\nKeep local language and approved source wording.\n", "utf8");
    const manifestPath = path.join(target, ".wiki-standard.yaml");
    writeFileSync(manifestPath, readFileSync(manifestPath, "utf8").replace("roles:\n", 'roles:\n  authoring_policy: "policies/STYLE.md"\n'), "utf8");
    const before = treeHash(target);
    const result = runPlan("init", target, "--dry-run", "--profile", "portable-core", "--blank", "--title", "Custom policy fixture", "--accent", "#0b7285", "--json");
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const plan = JSON.parse(result.stdout);
    assert.equal(plan.proposedManifest.roles.authoring_policy, "policies/STYLE.md");
    assert.equal(plan.layout.find((entry) => entry.role === "authoring_policy")?.path, "policies/STYLE.md");
    assert.equal(plan.layout.find((entry) => entry.role === "authoring_policy")?.action, "preserve-and-review");
    assert.equal(plan.layout.some((entry) => entry.path === "AUTHORING.md"), false);
    assert.equal(treeHash(target), before);
    assert.equal(existsSync(path.join(target, "AUTHORING.md")), false);
  });
});

test("current init plans reject malformed roles and nonportable authoring policy paths without writing", () => {
  withCurrentLifecycleRelease(({ fixtureRoot, runPlan }) => {
    const cases = [
      ["scalar-roles", "invalid", /roles must be a mapping/],
      ["array-roles", [], /roles must be a mapping/],
      ["null-roles", null, /roles must be a mapping/],
      ...[
        ["absolute", "/outside.md"],
        ["traversal", "../outside.md"],
        ["nested-traversal", "policies/../outside.md"],
        ["windows", "C:\\policies\\STYLE.md"],
        ["uri", "https://example.test/STYLE.md"],
        ["empty", ""],
        ["null", null],
        ["empty-segment", "policies//STYLE.md"],
        ["dot-segment", "./STYLE.md"],
        ["nul", "policies/STYLE\u0000.md"],
      ].map(([name, authoringPath]) => [name, { authoring_policy: authoringPath }, /authoring_policy.*(?:portable|relative|path)/]),
    ];
    for (const [name, roles, message] of cases) {
      const target = path.join(fixtureRoot, name);
      mkdirSync(target);
      writeFileSync(path.join(target, ".wiki-standard.yaml"), `${JSON.stringify({ roles })}\n`, "utf8");
      const before = treeHash(target);
      const result = runPlan("init", target, "--dry-run", "--profile", "portable-core", "--blank", "--json");
      assert.equal(result.status, 2, `${name}: ${result.stderr || result.stdout}`);
      assert.match(result.stderr, message, name);
      assert.equal(result.stdout, "", `${name}: an invalid role must not produce a usable plan`);
      assert.equal(treeHash(target), before, `${name}: rejected planning must preserve the target`);
    }
  });
});

test("init plan preserves and reports collisions in an existing target", () => {
  const before = treeHash(POSITIVE);
  const result = run("init", POSITIVE, "--dry-run", "--profile", "portable-core", "--json");
  const after = treeHash(POSITIVE);
  assert.equal(result.status, 0, result.stderr || result.stdout);
  assert.equal(after, before);
  const plan = JSON.parse(result.stdout);
  assertLifecycleSchemaShape(plan);
  assert.ok(plan.safety.collisions.includes(".wiki-standard.yaml"));
  assert.ok(plan.safety.collisions.includes("knowledge/index.md"));
  assert.ok(plan.layout.filter((entry) => entry.collision).every((entry) => entry.action === "preserve-and-review"));
  assert.match(plan.clarificationProtocol.nextQuestion, /^Question 1 of 2:/);
  assert.match(plan.clarificationProtocol.nextQuestion, /research topic seed.*subject-empty local wiki/i);
  assert.match(plan.input.standardRevision, /^[0-9a-f]{40}$/);
  assert.equal(plan.proposedManifest.standard.revision, plan.input.standardRevision);
  assert.equal(plan.input.wikiUrl, null);
  assert.equal(plan.input.wikiUrlResolution, "not-applicable");
  assert.equal(plan.input.deployment, "none");
  assert.equal(plan.input.proposedAccent, "#0b7285");
  assert.equal(plan.proposedManifest.capabilities.deployment, false);
  assert.equal(plan.candidate.starter.bootstrap.invocation, "standard-repository-url-only");
  assert.ok(plan.layout.some((entry) => entry.path === "CLAUDE.md" && entry.classification === "render-template"));
  assert.ok(plan.layout.some((entry) => entry.path === "docs/project/status.md" && entry.classification === "render-template"));
  assert.deepEqual(plan.unresolvedInputs, [
    "starting point: research topic seed or subject-empty local wiki",
    "accent colour (proposed default #0b7285 when no evidenced brand colour exists)",
  ]);
  assert.deepEqual(plan.automaticResolutions, []);
});

test("init discovery rejects conflicting starting modes and invalid accent input", () => {
  const target = path.join(ROOT, "fixtures/lifecycle/not-created-by-dry-run");
  const conflicting = run("init", target, "--dry-run", "--seed", "seed", "--blank", "--json");
  assert.equal(conflicting.status, 2);
  assert.match(conflicting.stderr, /either --seed or --blank, not both/);

  const invalidAccent = run("init", target, "--dry-run", "--blank", "--accent", "teal", "--json");
  assert.equal(invalidAccent.status, 2);
  assert.match(invalidAccent.stderr, /six-digit hex colour/);

  const sameRoot = run("init", ROOT, "--dry-run", "--blank", "--json");
  assert.equal(sameRoot.status, 2);
  assert.match(sameRoot.stderr, /independent repository path/);
});

test("subject-empty discovery asks for a title before the accent and invents no topic", () => {
  const target = path.join(ROOT, "fixtures/lifecycle/not-created-by-dry-run");
  const result = run("init", target, "--dry-run", "--blank", "--profile", "portable-core", "--json");
  assert.equal(result.status, 0, result.stderr || result.stdout);
  const plan = JSON.parse(result.stdout);
  assert.equal(plan.input.startingPoint, "subject-empty-local");
  assert.equal(plan.input.subjectEmpty, true);
  assert.equal(plan.input.topic, null);
  assert.deepEqual(plan.unresolvedInputs, [
    "project title for the subject-empty local wiki",
    "accent colour (proposed default #0b7285 when no evidenced brand colour exists)",
  ]);
  assert.match(plan.clarificationProtocol.nextQuestion, /^Question 1 of 2: Confirm project title/);
  const homepageTemplate = readFileSync(path.join(ROOT, "starter/templates/docs/index.md.tmpl"), "utf8");
  assert.match(homepageTemplate, /GOVERNING_QUESTION_CALLOUT_OR_SUBJECT_EMPTY_NOTICE/);
  assert.doesNotMatch(homepageTemplate, /\{\{GOVERNING_QUESTION\}\}/);
});

test("full-profile module and CLI emit a schema-valid conformant report from explicit gate evidence", () => {
  const automated = [
    "DKBWS-CORE-001",
    "DKBWS-CORE-002",
    "DKBWS-OKF-001",
    "DKBWS-OKF-002",
    "DKBWS-OKF-003",
  ].map((requirement) => ({ requirement, status: "pass", evidence: ["suite"] }));
  const receipt = receiptFor(POSITIVE, "portable-core", automated);
  const report = buildFullProfileReport({ target: POSITIVE, receipt });
  assert.equal(report.command, "verify");
  assert.equal(report.summary.profileComplete, true);
  assert.equal(report.summary.evaluationComplete, true);
  assert.equal(report.verification.result.conformance, "conformant");
  assert.equal(report.requirementResults.find((item) => item.requirement === "DKBWS-SEC-001").status, "waived");

  const validate = new Ajv2020({ strict: false, allErrors: true }).compile(REPORT_SCHEMA);
  assert.equal(validate(report), true, JSON.stringify(validate.errors));

  const receiptDirectory = mkdtempSync(path.join(os.tmpdir(), "denchco-full-report-"));
  try {
    const receiptPath = path.join(receiptDirectory, "receipt.json");
    writeFileSync(receiptPath, JSON.stringify(receipt), "utf8");
    const cli = spawnSync(process.execPath, [
      FULL_REPORT_CLI,
      "--target",
      POSITIVE,
      "--receipt",
      receiptPath,
      "--compact",
    ], { cwd: ROOT, encoding: "utf8" });
    assert.equal(cli.status, 0, cli.stderr || cli.stdout);
    assert.equal(JSON.parse(cli.stdout).summary.profileComplete, true);
  } finally {
    rmSync(receiptDirectory, { recursive: true, force: true });
  }
});

test("full-profile reporting leaves absent gates not checked and rejects unsupported pass evidence", () => {
  const partialReceipt = receiptFor(POSITIVE, "portable-core", [], {
    gates: [],
    canonicalMutation: { status: "not-checked", changedPaths: [], reason: "Fixture omitted the mutation gate." },
  });
  const partial = buildFullProfileReport({ target: POSITIVE, receipt: partialReceipt });
  assert.equal(partial.summary.profileComplete, false);
  assert.equal(partial.summary.evaluationComplete, false);
  assert.ok(partial.summary.notCheckedRequirements >= 1);
  assert.ok(partial.outstandingManualChecks.length >= 1);

  const invalid = receiptFor(POSITIVE, "portable-core", [{
    requirement: "DKBWS-CORE-001",
    status: "pass",
    evidence: [],
  }], {
    gates: [{
      id: "unsupported-pass",
      status: "pass",
      exitCode: 0,
      evidence: [],
      results: [{ requirement: "DKBWS-CORE-001", status: "pass", evidence: [] }],
    }],
  });
  assert.throws(
    () => buildFullProfileReport({ target: POSITIVE, receipt: invalid }),
    (error) => error instanceof ReceiptError && /does not match|no explicit evidence/.test(error.message),
  );
});

test("current profile accounting excludes the retired identifier and rejects obsolete receipt results", () => {
  const catalogue = loadRequirementCatalogue({ standardRoot: ROOT });
  assert.equal(catalogue.ids.has("DKBWS-HUMAN-003"), false);
  for (const profileId of listProfileIds({ standardRoot: ROOT })) {
    const profile = loadProfile(profileId, { standardRoot: ROOT, requirementIds: catalogue.ids });
    assert.equal(profile.requirements.includes("DKBWS-HUMAN-003"), false, profileId);
  }
  const report = buildFullProfileReport({
    target: ROOT,
    receipt: receiptFor(ROOT, "standard-production", [], { gates: [] }),
  });
  assert.equal(report.requirementResults.some((item) => item.requirement === "DKBWS-HUMAN-003"), false);
  assert.throws(
    () => buildFullProfileReport({
      target: ROOT,
      receipt: receiptFor(ROOT, "standard-production", [{
        requirement: "DKBWS-HUMAN-003",
        status: "pass",
        evidence: ["suite"],
      }]),
    }),
    (error) => error instanceof ReceiptError && /unknown requirement DKBWS-HUMAN-003/.test(error.message),
  );
});

test("reserved verification receipt paths reject project-only consumer summaries", () => {
  const summary = JSON.parse(readFileSync(INVALID_CONSUMER_RECEIPT, "utf8"));
  const validate = new Ajv2020({ strict: false, allErrors: true }).compile(RECEIPT_SCHEMA);
  assert.equal(validate(summary), false);
  assert.ok(validate.errors.some((error) => error.keyword === "required"));
  assert.throws(
    () => buildFullProfileReport({ target: ROOT, receipt: summary }),
    (error) => error instanceof ReceiptError && /does not match/.test(error.message),
  );
});

test("distribution provenance cannot satisfy Standard Production maintainer provenance", () => {
  const catalogue = loadRequirementCatalogue({ standardRoot: ROOT });
  const profile = loadProfile("standard-production", { standardRoot: ROOT, requirementIds: catalogue.ids });
  const results = profile.requirements
    .filter((requirement) => requirement !== "DKBWS-PROV-001")
    .map((requirement) => requirement === "DKBWS-SEC-001"
      ? {
        requirement,
        status: "pass",
        evidence: ["suite"],
        subcontrols: [
          "secrets-and-authorization",
          "personal-and-confidential-data",
          "copyright-licensing-and-retention",
          "untrusted-and-generated-content",
        ].map((id) => ({ id, status: "pass", evidence: ["suite"] })),
      }
      : { requirement, status: "pass", evidence: ["suite"] });
  const receipt = receiptFor(ROOT, "standard-production", results, {
    provenance: {
      requirement: "DKBWS-PROV-001",
      mode: "distribution",
      status: "not-checked",
      readOnly: true,
      git: { status: "pass" },
      jujutsu: { status: "not-checked", reason: "Distribution mode." },
    },
  });
  const report = buildFullProfileReport({ target: ROOT, receipt });
  assert.equal(report.requirementResults.find((item) => item.requirement === "DKBWS-PROV-001").status, "not-checked");
  assert.ok(report.capabilityStates.some((item) => item.expected === null && item.verificationStatus === "not-checked"));
  assert.deepEqual(new Set(selectedNotCheckedCapabilityIds(report)), new Set(["local_service", "jujutsu"]));
  assert.equal(report.requirementResults.find(item => item.requirement === "DKBWS-RUNTIME-002").status, "not-checked");
  assert.equal(report.summary.profileComplete, false);
  assert.equal(report.summary.evaluationComplete, false);
});

test("maintainer provenance also requires the end-of-development-turn instruction and helper gate", () => {
  const provenance = {
    requirement: "DKBWS-PROV-001",
    mode: "maintainer",
    status: "pass",
    readOnly: true,
    git: { status: "pass" },
    jujutsu: { status: "pass" },
  };
  const missingPolicy = buildFullProfileReport({
    target: ROOT,
    receipt: receiptFor(ROOT, "standard-production", [], { provenance, gates: [] }),
  });
  const missingResult = missingPolicy.requirementResults.find((item) => item.requirement === "DKBWS-PROV-001");
  assert.equal(missingResult.status, "not-checked");
  assert.match(missingResult.reason, /instruction\/helper gate/);

  const completePolicy = buildFullProfileReport({
    target: ROOT,
    receipt: receiptFor(ROOT, "standard-production", [{
      requirement: "DKBWS-PROV-001",
      status: "pass",
      evidence: ["suite"],
    }], { provenance }),
  });
  const completeResult = completePolicy.requirementResults.find((item) => item.requirement === "DKBWS-PROV-001");
  assert.equal(completeResult.status, "pass");
  assert.match(completeResult.reason, /end-of-development-turn commit mechanism/);
});

test("full-profile conformance fails required-false and exact-value capability drift", () => {
  withTemporaryRoot((root) => {
    writePortableProject(root);
    writeFileSync(path.join(root, ".wiki-standard.yaml"), [
      "schema: https://example.test/manifest-v1.json",
      "standard:",
      "  name: DenchCo Knowledge Base Wiki Standard",
      "  version: 0.1.0-candidate",
      "  source: local-test",
      "profile: standard-production",
      "okf_version: '0.2'",
      "roles:",
      "  okf_bundle: knowledge",
      "capabilities:",
      "  evidence_governance: false",
      "  human_wiki: true",
      "  llm_wiki: true",
      "  human_renderer: wrong-renderer",
      "  graphify: true",
      "  local_browser_runtimes: true",
      "  browser_verification: true",
      "  local_service: fixture-user-service",
      "  jujutsu: true",
      "deviations: []",
      "",
    ].join("\n"), "utf8");
    const catalogue = loadRequirementCatalogue({ standardRoot: ROOT });
    const profile = loadProfile("standard-production", { standardRoot: ROOT, requirementIds: catalogue.ids });
    const results = profile.requirements
      .filter((requirement) => requirement !== "DKBWS-PROV-001")
      .map((requirement) => requirement === "DKBWS-SEC-001"
        ? {
          requirement,
          status: "pass",
          evidence: ["suite"],
          subcontrols: [
            "secrets-and-authorization",
            "personal-and-confidential-data",
            "copyright-licensing-and-retention",
            "untrusted-and-generated-content",
          ].map((id) => ({ id, status: "pass", evidence: ["suite"] })),
        }
        : { requirement, status: "pass", evidence: ["suite"] });
    const receipt = receiptFor(root, "standard-production", results, {
      provenance: {
        requirement: "DKBWS-PROV-001",
        mode: "maintainer",
        status: "pass",
        readOnly: true,
        git: { status: "pass" },
        jujutsu: { status: "pass" },
      },
    });
    const report = buildFullProfileReport({ target: root, receipt });
    assert.equal(report.summary.profileComplete, false);
    assert.equal(report.summary.failedCapabilities, 5);
    assert.equal(report.capabilityStates.find((item) => item.id === "evidence_governance").verificationStatus, "fail");
    assert.equal(report.capabilityStates.find((item) => item.id === "human_renderer").verificationStatus, "fail");
    assert.equal(report.capabilityStates.find((item) => item.id === "standard_change_intake").verificationStatus, "fail");
    assert.equal(report.capabilityStates.find((item) => item.id === "development_response_links").verificationStatus, "fail");
    assert.equal(report.capabilityStates.find((item) => item.id === "source_citation_style").verificationStatus, "fail");
  });
});


const MAINTAINER_PROVENANCE_FIXTURE = {
  requirement: "DKBWS-PROV-001",
  mode: "maintainer",
  status: "pass",
  readOnly: true,
  git: { status: "pass" },
  jujutsu: { status: "pass" },
};

function completeProductionReceipt(target = ROOT) {
  const catalogue = loadRequirementCatalogue({ standardRoot: ROOT });
  const profile = loadProfile("standard-production", { standardRoot: ROOT, requirementIds: catalogue.ids });
  return receiptFor(target, profile.id, profile.requirements.map(requirement => ({
    requirement,
    status: "pass",
    evidence: ["suite"],
    ...(requirement === "DKBWS-SEC-001" ? {
      subcontrols: [
        "secrets-and-authorization",
        "personal-and-confidential-data",
        "copyright-licensing-and-retention",
        "untrusted-and-generated-content",
      ].map(id => ({ id, status: "pass", evidence: ["suite"] })),
    } : {}),
  })), { provenance: MAINTAINER_PROVENANCE_FIXTURE });
}

function reportRequirement(report, requirement) {
  return report.requirementResults.find(item => item.requirement === requirement);
}

function portableReceipt(root) {
  const receipt = completeProductionReceipt(root);
  receipt.profile = "portable-core";
  receipt.gates[0].results = receipt.gates[0].results.filter(item => /^DKBWS-(CORE|OKF|SEC)-/.test(item.requirement));
  return receipt;
}

test("full strict verdict rejects invalid declarations and guidance failures despite complete gate claims", () => {
  withTemporaryRoot(root => {
    writePortableProject(root);
    const receipt = portableReceipt(root);
    const manifest = path.join(root, ".wiki-standard.yaml");
    const valid = readFileSync(manifest, "utf8");
    assert.equal(buildFullProfileReport({ target: root, receipt }).summary.status, "conformant");
    for (const invalid of [
      valid.replace("okf_version: '0.2'", "okf_version: '0.1'"),
      valid.replace("capabilities: {}", "capabilities: {development_response_links: live-wiki, human_wiki_url: docs/index.md}"),
    ]) {
      writeFileSync(manifest, invalid);
      const report = buildFullProfileReport({ target: root, receipt });
      assert.equal(report.manifest.valid, false);
      assert.equal(report.summary.profileComplete, false);
      assert.equal(report.verification.result.status, "fail");
      assert.equal(report.summary.status, "nonconformant");
      assert.equal(report.okf.conformant, true, "manifest errors do not alter portable content");
    }
    writeFileSync(manifest, valid);
    writeFileSync(path.join(root, "knowledge/concept.md"), "---\ntype: Fixture\nstatus: unsupported\n---\n");
    const strict = buildFullProfileReport({ target: root, receipt });
    assert.equal(strict.okf.conformant, true);
    assert.ok(strict.summary.warnings > 0);
    assert.equal(strict.summary.status, "nonconformant");
  });
});

test("expired and future-reviewed exceptions never supply missing proof or erase a failed control", () => {
  withTemporaryRoot(root => {
    const receipt = portableReceipt(root);
    const security = receipt.gates[0].results.pop();
    assert.equal(security.requirement, "DKBWS-SEC-001");
    const waiver = { requirement: security.requirement, status: "waived", authority: "fixture", reason: "Test only" };
    for (const [dates, code] of [
      [{ expires: "2023-01-01", reviewed_at: "2022-01-01" }, "012"],
      [{ expires: receipt.evaluationDate }, "012"],
      [{ reviewed_at: "2026-08-04" }, "013"],
      [{ status: "not-applicable" }, "014"],
    ]) {
      writePortableProject(root, { deviation: { ...waiver, ...dates } });
      const report = buildFullProfileReport({ target: root, receipt });
      assert.equal(report.summary.status, "nonconformant");
      assert.ok(report.diagnostics.some(item => item.code === `DKBWS-MANIFEST-DEVIATION-${code}`));
      assert.equal(reportRequirement(report, security.requirement).status, "not-checked");
    }
    writePortableProject(root, { deviation: { ...waiver, expires: "2026-08-04" } });
    assert.equal(buildFullProfileReport({ target: root, receipt }).summary.status, "conformant");
    security.subcontrols[0].status = "fail";
    receipt.gates[0].results.push(security);
    const failed = buildFullProfileReport({ target: root, receipt });
    assert.equal(failed.summary.status, "nonconformant");
    assert.equal(reportRequirement(failed, security.requirement).subcontrols[0].status, "fail");
  });
});

test("receipt replay rechecks both gate and manual SHA-256 evidence inside the target", () => {
  withTemporaryRoot(root => {
    writePortableProject(root);
    for (const manual of [false, true]) {
      const receipt = portableReceipt(root);
      const item = { id: "suite", kind: "file", description: "Fixture evidence", location: "proof.json",
        sha256: createHash("sha256").update("{}").digest("hex") };
      if (manual) {
        receipt.manualChecks = [{ id: "review", requirement: "DKBWS-CORE-001", status: "pass",
          proofs: ["canonical-source"], reason: "Reviewed the fixture.", evidence: [item] }];
      } else receipt.gates[0].evidence = [item];
      const build = () => buildFullProfileReport({ target: root, receipt });
      assert.throws(build, /unavailable/);
      const file = path.join(root, item.location);
      writeFileSync(file, "{}");
      assert.equal(build().summary.profileComplete, true);
      writeFileSync(file, "{}\n");
      assert.throws(build, /SHA-256 mismatch/);
      rmSync(file);
      symlinkSync("knowledge/index.md", file);
      assert.throws(build, /symbolic links/);
      rmSync(file);
      item.location = "../proof.json";
      assert.throws(build, /repository-relative/);
    }
  });
});

test("OKF export retains nested generated-looking paths, BOM, CRLF, and exact extension integers", () => {
  withTemporaryRoot(root => {
    writePortableProject(root);
    const raw = "\uFEFF---\r\ntype: Test\r\nx-local: [9007199254740993, -9007199254740993, 42]\r\n---\r\n\r\n# Test\r\n";
    const directory = path.join(root, "knowledge", "site", "dist", "build", "graphify-out");
    mkdirSync(directory, { recursive: true });
    writeFileSync(path.join(directory, "article.md"), raw);
    const result = run("export-okf", root, "--strict", "--json");
    assert.equal(result.status, 0, result.stderr || result.stdout);
    const file = JSON.parse(result.stdout).bundles[0].files.find(item => item.path === "site/dist/build/graphify-out/article.md");
    assert.equal(file.raw, raw);
    assert.equal(file.sha256, createHash("sha256").update(raw).digest("hex"));
    assert.deepEqual(file.frontmatter["x-local"], ["9007199254740993", "-9007199254740993", 42]);
  });
});

test("full-profile proof catalogue covers every active requirement without reviving retired identifiers", () => {
  const catalogue = loadRequirementCatalogue({ standardRoot: ROOT });
  assert.deepEqual(new Set(Object.keys(REQUIREMENT_PROOFS)), new Set([...catalogue.ids].filter(id => id !== "DKBWS-SEC-001")));
  for (const [requirement, proofs] of Object.entries(REQUIREMENT_PROOFS)) {
    assert.ok(proofs.length > 0, requirement);
    assert.equal(new Set(proofs).size, proofs.length, requirement);
  }
  assert.equal(Object.hasOwn(REQUIREMENT_PROOFS, "DKBWS-HUMAN-003"), false);
});

test("reference receipt proof ownership follows executed commands and no deleted gate retains its proofs", () => {
  const source = readFileSync(path.join(ROOT, "scripts/verify.mjs"), "utf8");
  // Exercise the production emitter without executing verification or reading
  // derived artifacts. Fixture evidence is deliberate and remains in memory.
  const emitter = source.slice(source.indexOf("function buildReceipt("), source.indexOf("function evidence("));
  const resultHelpers = source.slice(source.indexOf("function result("), source.indexOf("function exactSet("));
  const gateDeclaration = source.slice(source.indexOf("const gates = ["), source.indexOf("const receiptDirectory ="));
  const context = {
    root: ROOT, path, process, readFileSync,
    parse: text => parseDocument(text).toJS(),
    provenanceMode: "maintainer",
    provenance: MAINTAINER_PROVENANCE_FIXTURE,
    canonicalAfter: { size: 1 },
    startedAt: "2026-08-03T10:00:00Z",
    evidence: (id, kind, description, location) => ({ id, kind, description, location }),
  };
  const { receipt, commands } = JSON.parse(runInNewContext(
    `${emitter}\n${resultHelpers}\n${gateDeclaration}\nJSON.stringify({ receipt: buildReceipt(provenance), commands: gates })`, context,
  ));
  for (const gate of receipt.gates.filter(item => item.command.startsWith("npm run "))) {
    assert.ok(commands.includes(gate.command.slice("npm run ".length)), `${gate.id} must record a command executed by verify`);
  }
  const owners = (requirement, proof) => receipt.gates.filter(gate => gate.results.some(result => result.requirement === requirement && result.proofs?.includes(proof))).map(gate => gate.id);
  for (const [requirement, proof, owner] of [
    ["DKBWS-DESIGN-001", "design-fixtures", "check"],
    ["DKBWS-DESIGN-002", "header-fixtures", "check"],
    ["DKBWS-DESIGN-002", "browser-chromium", "header-browser"],
    ["DKBWS-DESIGN-002", "browser-webkit", "header-browser"],
    ["DKBWS-DESIGN-002", "browser-header-interaction", "header-browser"],
    ["DKBWS-DESIGN-002", "browser-header-reflow", "header-browser"],
    ["DKBWS-DESIGN-002", "browser-header-surface", "header-browser"],
    ["DKBWS-DESIGN-002", "browser-header-tones", "header-browser"],
    ["DKBWS-HUMAN-002", "browser-question-insets", "browser"],
    ["DKBWS-RENDER-001", "dependencies", "check"],
    ["DKBWS-RUNTIME-002", "service-fixtures", "check"],
    ["DKBWS-RUNTIME-002", "live-service", "managed-service"],
    ["DKBWS-LINK-002", "built-citations", "built-citations"],
    ["DKBWS-LINK-002", "browser-citations", "browser"],
  ]) assert.deepEqual(owners(requirement, proof), [owner], `${requirement}:${proof}`);
  assert.equal(buildFullProfileReport({ target: ROOT, receipt }).summary.profileComplete, true);
  for (const removed of receipt.gates) {
    const incomplete = structuredClone(receipt);
    incomplete.gates = incomplete.gates.filter(gate => gate.id !== removed.id);
    const report = buildFullProfileReport({ target: ROOT, receipt: incomplete });
    assert.equal(report.summary.profileComplete, false, removed.id);
    for (const result of removed.results) {
      for (const proof of result.proofs ?? []) {
        const outcome = reportRequirement(report, result.requirement).proofResults.find(item => item.id === proof);
        assert.equal(outcome.status, "not-checked", `${removed.id}:${result.requirement}:${proof}`);
      }
    }
  }
});

test("full-profile reporting requires each proof of every selected compound obligation", () => {
  const complete = completeProductionReceipt();
  const baseline = buildFullProfileReport({ target: ROOT, receipt: complete });
  assert.equal(baseline.summary.profileComplete, true, JSON.stringify(baseline.summary));
  for (const result of complete.gates[0].results.filter(item => item.proofs?.length > 1)) {
    for (const missing of result.proofs) {
      const receipt = structuredClone(complete);
      receipt.gates[0].results.find(item => item.requirement === result.requirement).proofs = result.proofs.filter(id => id !== missing);
      const report = buildFullProfileReport({ target: ROOT, receipt });
      const outcome = reportRequirement(report, result.requirement);
      assert.equal(outcome.status, "not-checked", `${result.requirement}:${missing}`);
      assert.deepEqual(outcome.proofResults.filter(item => item.status === "not-checked").map(item => item.id), [missing]);
      assert.equal(report.summary.profileComplete, false, `${result.requirement}:${missing}`);
      assert.equal(report.summary.evaluationComplete, false, `${result.requirement}:${missing}`);
      assert.ok(report.outstandingManualChecks.some(item => item.requirement === result.requirement && item.proof === missing));
    }
  }
});

test("full-profile reporting cannot use generic legacy passes to replace missing browser and citation proofs", () => {
  const receipt = completeProductionReceipt();
  const browserRequirements = ["DKBWS-HUMAN-001", "DKBWS-HUMAN-002", "DKBWS-HUMAN-004", "DKBWS-LINK-002", "DKBWS-GRAPH-001", "DKBWS-DESIGN-001", "DKBWS-DESIGN-002"];
  for (const result of receipt.gates[0].results) {
    if (!browserRequirements.includes(result.requirement)) continue;
    result.proofs = result.proofs.filter(id => !id.startsWith("browser-") && id !== "built-citations");
  }
  receipt.gates.push({
    id: "renamed-consumer-browser-suite",
    status: "pass",
    exitCode: 0,
    evidence: [{ id: "old-output", kind: "command", description: "Legacy summary did not identify its proof scope." }],
    results: browserRequirements.map(requirement => ({ requirement, status: "pass", evidence: ["old-output"] })),
  });
  const report = buildFullProfileReport({ target: ROOT, receipt });
  for (const requirement of browserRequirements) assert.equal(reportRequirement(report, requirement).status, "not-checked", requirement);
  for (const id of ["human_wiki", "human_renderer", "graphify", "browser_verification", "source_citation_style"]) {
    assert.equal(report.capabilityStates.find(item => item.id === id).verificationStatus, "not-checked", id);
  }
  assert.equal(report.summary.profileComplete, false);
});

test("full-profile proof evidence can be split across independent consumer gates and explicit manual checks", () => {
  const receipt = completeProductionReceipt();
  const requirement = "DKBWS-LINK-002";
  receipt.gates[0].results = receipt.gates[0].results.filter(item => item.requirement !== requirement);
  receipt.gates.push(...REQUIREMENT_PROOFS[requirement].slice(0, -1).map((proof, index) => ({
    id: `consumer-command-${index}`,
    status: "pass",
    exitCode: 0,
    evidence: [{ id: "observations", kind: "command", description: `Explicit ${proof} evidence.` }],
    results: [{ requirement, status: "pass", proofs: [proof], evidence: ["observations"] }],
  })));
  receipt.manualChecks = [{
    id: "consumer-accessibility-review",
    requirement,
    status: "pass",
    reason: "The reviewer exercised all reader citations at desktop and mobile widths.",
    evidence: [{ id: "review", kind: "manual-review", description: "Recorded browser interaction review." }],
  }];
  const generic = buildFullProfileReport({ target: ROOT, receipt });
  assert.equal(reportRequirement(generic, requirement).status, "not-checked");
  receipt.manualChecks[0].proofs = ["browser-citations"];
  const complete = buildFullProfileReport({ target: ROOT, receipt });
  assert.equal(complete.summary.profileComplete, true);
  assert.equal(reportRequirement(complete, requirement).proofResults.find(item => item.id === "browser-citations").evidence[0], "manual:consumer-accessibility-review:review");

  receipt.gates.push({
    id: "contradictory-current-browser-review",
    status: "fail",
    evidence: [{ id: "broken-target", kind: "browser-test", description: "A current citation target failed." }],
    results: [{ requirement, status: "fail", proofs: ["browser-citations"], evidence: ["broken-target"] }],
  });
  const failed = buildFullProfileReport({ target: ROOT, receipt });
  assert.equal(reportRequirement(failed, requirement).status, "fail");
  assert.equal(reportRequirement(failed, requirement).proofResults.find(item => item.id === "browser-citations").status, "fail");
  assert.equal(failed.summary.profileComplete, false);
});

test("full-profile proof validation rejects unknown, duplicate and cross-requirement labels", () => {
  for (const proofs of [["browser-layout"], ["source-links", "source-links"], ["invented-pass"]]) {
    const receipt = completeProductionReceipt();
    receipt.gates[0].results.find(item => item.requirement === "DKBWS-LINK-002").proofs = proofs;
    assert.throws(() => buildFullProfileReport({ target: ROOT, receipt }), ReceiptError, proofs.join(","));
  }
  const receipt = completeProductionReceipt();
  receipt.gates[0].results.find(item => item.requirement === "DKBWS-SEC-001").proofs = ["source-links"];
  assert.throws(() => buildFullProfileReport({ target: ROOT, receipt }), /unknown proof/);
});

test("full-profile failed requirements retain their missing proofs and incomplete evaluation", () => {
  const receipt = completeProductionReceipt();
  const requirement = "DKBWS-LINK-002";
  const result = receipt.gates[0].results.find(item => item.requirement === requirement);
  result.status = "fail";
  result.proofs = ["source-links"];
  const report = buildFullProfileReport({ target: ROOT, receipt });
  assert.equal(reportRequirement(report, requirement).status, "fail");
  assert.equal(report.summary.evaluationComplete, false);
  assert.equal(report.verification.result.status, "fail");
  assert.deepEqual(report.outstandingManualChecks.filter(item => item.requirement === requirement).map(item => item.proof), ["renderer-fixtures", "built-citations", "browser-citations"]);
});

test("full-profile mutation evidence cannot contradict itself or disappear on a narrower profile", () => {
  const contradictory = completeProductionReceipt();
  contradictory.canonicalMutation.changedPaths = ["docs/index.md"];
  assert.throws(() => buildFullProfileReport({ target: ROOT, receipt: contradictory }), ReceiptError);
  const portableResults = ["DKBWS-CORE-001", "DKBWS-CORE-002", "DKBWS-OKF-001", "DKBWS-OKF-002", "DKBWS-OKF-003"]
    .map(requirement => ({ requirement, status: "pass", evidence: ["suite"] }));
  for (const status of ["fail", "not-checked"]) {
    const receipt = receiptFor(POSITIVE, "portable-core", portableResults, {
      canonicalMutation: { status, changedPaths: status === "fail" ? ["knowledge/concept.md"] : [] },
    });
    const report = buildFullProfileReport({ target: POSITIVE, receipt });
    assert.equal(report.summary.profileComplete, false);
    assert.equal(report.verification.result.status, status === "fail" ? "fail" : "partial");
    assert.equal(report.summary.evaluationComplete, status === "fail");
    assert.equal(report.requirementResults.some(item => item.requirement === "DKBWS-VERIFY-001"), false, "the global guard must not change the selected requirement closure");
  }
});

test("full-profile evidence keeps security, provenance and canonical mutation independently required", () => {
  const receipt = completeProductionReceipt();
  receipt.gates[0].results.find(item => item.requirement === "DKBWS-SEC-001").subcontrols.pop();
  receipt.gates[0].results.find(item => item.requirement === "DKBWS-PROV-001").proofs = [];
  receipt.canonicalMutation = { status: "not-checked", changedPaths: [], reason: "No before/after snapshot." };
  const report = buildFullProfileReport({ target: ROOT, receipt });
  for (const requirement of ["DKBWS-SEC-001", "DKBWS-PROV-001", "DKBWS-VERIFY-001"]) {
    assert.equal(reportRequirement(report, requirement).status, "not-checked", requirement);
  }
  assert.equal(reportRequirement(report, "DKBWS-PROV-001").proofResults.find(item => item.id === "turn-policy").status, "not-checked");
  assert.equal(reportRequirement(report, "DKBWS-PROV-001").proofResults.find(item => item.id === "maintainer-workspace").status, "pass");
  assert.equal(reportRequirement(report, "DKBWS-VERIFY-001").proofResults.find(item => item.id === "canonical-mutation").status, "not-checked");
  receipt.canonicalMutation.status = "fail";
  receipt.canonicalMutation.changedPaths = ["docs/index.md"];
  const mutated = buildFullProfileReport({ target: ROOT, receipt });
  assert.equal(reportRequirement(mutated, "DKBWS-VERIFY-001").status, "fail");
  assert.equal(reportRequirement(mutated, "DKBWS-VERIFY-001").proofResults.find(item => item.id === "canonical-mutation").status, "fail");

  const uncheckedSecurity = completeProductionReceipt();
  uncheckedSecurity.gates[0].status = "not-checked";
  uncheckedSecurity.gates[0].results = [uncheckedSecurity.gates[0].results.find(item => item.requirement === "DKBWS-SEC-001")];
  uncheckedSecurity.gates[0].results[0].status = "not-checked";
  assert.throws(() => buildFullProfileReport({ target: ROOT, receipt: uncheckedSecurity }), /cannot emit a passing security subcontrol/);
});

test("full-profile release proof requires both immutable identity and migration notes", () => {
  withTemporaryRoot(root => {
    writePortableProject(root);
    const manifest = parseDocument(readFileSync(path.join(ROOT, ".wiki-standard.yaml"), "utf8"));
    manifest.set("profile", "managed-full");
    writeFileSync(path.join(root, ".wiki-standard.yaml"), manifest.toString());
    const receipt = completeProductionReceipt(root);
    receipt.profile = "managed-full";
    for (const missing of REQUIREMENT_PROOFS["DKBWS-RELEASE-001"]) {
      receipt.gates[0].results = receipt.gates[0].results.filter(item => item.requirement !== "DKBWS-RELEASE-001");
      receipt.gates[0].results.push({
        requirement: "DKBWS-RELEASE-001",
        status: "pass",
        proofs: REQUIREMENT_PROOFS["DKBWS-RELEASE-001"].filter(id => id !== missing),
        evidence: ["suite"],
      });
      const result = reportRequirement(buildFullProfileReport({ target: root, receipt }), "DKBWS-RELEASE-001");
      assert.equal(result.status, "not-checked");
      assert.deepEqual(result.proofResults.filter(item => item.status === "not-checked").map(item => item.id), [missing]);
    }
  });
});

test("full-profile proof overlays preserve conditional not-applicable and explicit waiver boundaries", () => {
  withTemporaryRoot(root => {
    writePortableProject(root);
    const manifest = parseDocument(readFileSync(path.join(ROOT, ".wiki-standard.yaml"), "utf8"));
    manifest.set("deviations", [
      { requirement: "DKBWS-HUMAN-004", status: "not-applicable", reason: "The subject-empty fixture declares no governing question." },
      { requirement: "DKBWS-GRAPH-001", status: "waived", reason: "Fixture-only bounded waiver.", authority: "human:fixture", reviewed_at: "2026-08-03" },
    ]);
    manifest.deleteIn(["roles", "governing_question"]);
    manifest.deleteIn(["capabilities", "governing_question"]);
    writeFileSync(path.join(root, ".wiki-standard.yaml"), manifest.toString());
    const receipt = completeProductionReceipt(root);
    receipt.gates[0].results = receipt.gates[0].results.filter(item => !["DKBWS-HUMAN-004", "DKBWS-GRAPH-001"].includes(item.requirement));
    const report = buildFullProfileReport({ target: root, receipt });
    for (const [requirement, expected] of [["DKBWS-HUMAN-004", "not-applicable"], ["DKBWS-GRAPH-001", "waived"]]) {
      const result = reportRequirement(report, requirement);
      assert.equal(result.status, expected);
      assert.ok(result.proofResults.every(item => item.status === expected));
      assert.equal(report.outstandingManualChecks.some(item => item.requirement === requirement), false);
    }
    assert.equal(report.capabilityStates.find(item => item.id === "human_wiki").verificationStatus, "pass");
  });
});

test("OKF timestamps validate offsets, calendar dates, every timestamp field, and schema parity", () => {
  const ajv = new Ajv2020({ strict: false, allErrors: true });
  ajv.addFormat("date-time", { type: "string", validate: isDateTime });
  const validate = ajv.compile(OKF_SCHEMA);
  const forms = [
    [value => ({ generated: { by: "process:fixture", at: value } }), "OKF-DATETIME-001"],
    [value => ({ verified: { by: "human:fixture", at: value } }), "OKF-DATETIME-002"],
    [value => ({ verified: [{ by: "process:fixture", at: value }] }), "OKF-DATETIME-002"],
    [value => ({ sources: [{ resource: "fixture", last_modified: value }] }), "OKF-LAST-MODIFIED-001"],
    [value => ({ usage_window: { from: value, to: value } }), "OKF-USAGE-WINDOW-001"],
    [value => ({ sources: [{ resource: "fixture", usage_window: { from: value, to: value } }] }), "OKF-USAGE-WINDOW-001"],
    [value => ({ stale_after: value }), "OKF-STALE-AFTER-001"],
  ];
  const valid = ["2026-09-07T12:30:00Z", "2026-09-07T13:30:00+01:00", "2026-09-07T07:00:00-05:30", "2024-02-29T23:59:59.123Z"];
  const invalid = ["2026-09-07", "2026-09-07T12:30:00", "2026-02-30T12:30:00Z", "2026-02-29T12:30:00Z", "2026-09-07T24:00:00Z", "2026-09-07T12:60:00Z", "2026-09-07T12:30:60Z", "2026-09-07T12:30:00+24:00", "2026-09-07T12:30:00+01:60", 1788800000000];
  const root = mkdtempSync(path.join(os.tmpdir(), "denchco-okf-timestamp-"));
  try {
    for (const [make, code] of forms) {
      for (const value of [...valid, ...invalid]) {
        const metadata = { type: "Reference", ...make(value) };
        writeFileSync(path.join(root, "concept.md"), `---\n${JSON.stringify(metadata)}\n---\n# Timestamp fixture\n`);
        const diagnostics = [];
        const result = inspectOkfBundle(root, root, diagnostics, { evaluationDate: "2026-09-07" });
        const accepted = valid.includes(value);
        assert.equal(result.conformant, true, "optional metadata never changes hard portability");
        assert.equal(!diagnostics.some(item => item.code === code), accepted, `${code}: ${value}`);
        assert.equal(validate(metadata), accepted, JSON.stringify(validate.errors));
      }
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("OKF usage windows and staleness compare instants rather than offset strings", () => {
  const root = mkdtempSync(path.join(os.tmpdir(), "denchco-okf-instants-"));
  try {
    const check = metadata => {
      writeFileSync(path.join(root, "concept.md"), `---\n${JSON.stringify({ type: "Reference", ...metadata })}\n---\n# Fixture\n`);
      const diagnostics = [];
      const bundle = inspectOkfBundle(root, root, diagnostics, { evaluationDate: "2026-09-07" });
      return { diagnostics, bundle };
    };
    const chronological = check({ usage_window: { from: "2026-09-07T01:00:00+02:00", to: "2026-09-07T00:30:00Z" } });
    assert.equal(chronological.diagnostics.length, 0);
    const reversed = check({ usage_window: { from: "2026-09-07T00:30:00Z", to: "2026-09-07T01:00:00+02:00" } });
    assert.ok(reversed.diagnostics.some(item => item.code === "OKF-USAGE-WINDOW-002"));
    const fractional = check({ usage_window: { from: "2026-09-07T00:00:00.0002Z", to: "2026-09-07T01:00:00.0001+01:00" } });
    assert.ok(fractional.diagnostics.some(item => item.code === "OKF-USAGE-WINDOW-002"));
    const equal = check({ usage_window: { from: "2026-09-07T00:00:00.1000Z", to: "2026-09-07T01:00:00.1+01:00" } });
    assert.equal(equal.diagnostics.length, 0);
    for (const [stale_after, count] of [["2026-09-07T01:00:00+02:00", 1], ["2026-09-06T23:30:00-01:00", 0], ["2026-09-07T01:00:00+01:00", 1], ["2026-09-07T00:00:00.0001Z", 0]]) {
      const { diagnostics, bundle } = check({ stale_after });
      assert.equal(bundle.counts.stale, count);
      assert.equal(diagnostics.filter(item => item.code === "OKF-STALE-001").length, count);
    }
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("legacy dates remain lossless and explicit local date extensions pass strict guidance", () => {
  const legacy = path.join(ROOT, "fixtures/nonconforming/okf-date-precision");
  const before = treeHash(legacy);
  const result = losslessExport({ target: legacy, evaluationDate: "2026-09-07" });
  assert.equal(result.report.summary.errors, 0);
  assert.ok(result.report.diagnostics.some(item => item.code === "OKF-LAST-MODIFIED-001"));
  const concept = result.exportData.bundles[0].files.find(file => file.kind === "concept");
  assert.equal(concept.frontmatter.sources[0].last_modified, "2026-07-31");
  assert.equal(concept.frontmatter["x-local"].source_date_precision, "day");
  assert.equal(concept.raw, readFileSync(path.join(legacy, "concept.md"), "utf8"));
  assert.equal(treeHash(legacy), before);
  const strict = losslessExport({ target: legacy, evaluationDate: "2026-09-07", strict: true });
  assert.equal(strict.exportData, null);
  const local = losslessExport({ target: path.join(ROOT, "fixtures/conforming/okf-local-date-extension"), evaluationDate: "2026-09-07", strict: true });
  assert.equal(local.report.summary.warnings, 0);
  assert.equal(local.exportData.bundles[0].files[0].frontmatter["x-local"].last_modified_date, "2026-07-31");
});

test("OKF source identity lock pins canonical and superseded resources consistently", () => {
  const lock = JSON.parse(readFileSync(path.join(ROOT, "config/okf-source-lock.json"), "utf8"));
  const schema = JSON.parse(readFileSync(path.join(ROOT, "schema/okf-source-lock-v1.json"), "utf8"));
  const ajv = new Ajv2020({ strict: false, validateFormats: false });
  const validate = ajv.compile(schema);
  assert.equal(validate(lock), true, JSON.stringify(validate.errors));
  const ids = new Set(lock.records.map(record => record.id));
  assert.equal(ids.size, lock.records.length);
  const canonical = lock.records.find(record => record.id === lock.canonical);
  assert.equal(canonical.supersessionStatus, "current");
  assert.equal(canonical.role, "specification");
  assert.equal(canonical.supersededBy, null);
  const register = readFileSync(path.join(ROOT, "docs/sources.md"), "utf8");
  for (const record of lock.records) {
    assert.ok(record.immutableUrl.includes(`/blob/${record.revision}/`));
    assert.equal(record.url.replace("/blob/main/", `/blob/${record.revision}/`), record.immutableUrl);
    assert.equal(record.immutableUrl.replace("https://github.com/", "https://raw.githubusercontent.com/").replace("/blob/", "/"), record.rawUrl);
    assert.ok(register.includes(record.immutableUrl));
    assert.ok(register.includes(record.sha256));
    assert.ok(register.includes(record.retrievedAt));
    if (record.supersessionStatus === "superseded") assert.equal(record.supersededBy, lock.canonical);
    const missing = structuredClone(lock);
    delete missing.records.find(item => item.id === record.id).sha256;
    assert.equal(validate(missing), false, "source content digest is mandatory");
  }
});


test("maintainer provenance rejects unqualified JJ versions and keeps every workspace query read-only", () => {
  const fixture = mkdtempSync(path.join(os.tmpdir(), "denchco-jj-version-"));
  const repository = path.join(fixture, "repository ");
  const bin = path.join(fixture, "bin");
  const log = path.join(fixture, "jj-commands.jsonl");
  mkdirSync(path.join(repository, ".jj"), { recursive: true });
  mkdirSync(bin);
  const initialized = spawnSync("git", ["init", "--quiet"], { cwd: repository, encoding: "utf8" });
  assert.equal(initialized.status, 0, initialized.stderr);
  try {
    const fakeJj = path.join(bin, "jj");
    writeFileSync(fakeJj, [
      "#!/usr/bin/env node",
      "const { appendFileSync, realpathSync } = require('node:fs');",
      "const args = process.argv.slice(2);",
      "appendFileSync(process.env.PROVENANCE_TEST_LOG, JSON.stringify(args) + '\\n');",
      "const root = realpathSync(process.cwd());",
      "if (args.join(' ') === '--version') console.log(process.env.PROVENANCE_TEST_JJ_VERSION);",
      "else if (args.join(' ') === '--ignore-working-copy root') console.log(root);",
      "else if (args.join(' ') === '--ignore-working-copy git root') console.log(root + '/.git');",
      "else if (args[0] === '--ignore-working-copy' && args[1] === 'log') console.log('kkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkk\\n' + 'a'.repeat(40));",
      "else { console.error('Unexpected or mutating Jujutsu invocation'); process.exit(2); }",
      "",
    ].join("\n"));
    chmodSync(fakeJj, 0o755);
    const probe = version => spawnSync(process.execPath, [
      path.join(ROOT, "scripts/check-provenance.mjs"), "--root", repository, "--mode", "maintainer", "--json",
    ], {
      cwd: ROOT,
      encoding: "utf8",
      env: { ...process.env, PATH: `${bin}${path.delimiter}${process.env.PATH}`, PROVENANCE_TEST_LOG: log, PROVENANCE_TEST_JJ_VERSION: version },
    });
    for (const version of ["jj 0.44.0", "jj 0.45.0", "jj 0.45.2", "jj 1.0.0"]) {
      const rejected = probe(version);
      assert.equal(rejected.status, 1, rejected.stderr);
      assert.match(rejected.stderr, /Jujutsu 0\.45\.1 is the reference-qualified candidate version/);
    }
    writeFileSync(log, "");
    const result = probe("jj 0.45.1-7c41cdeb16b6b321c64e789a966b6adf723816a5");
    assert.equal(result.status, 0, result.stderr);
    const report = JSON.parse(result.stdout);
    assert.equal(report.jujutsu.referenceQualifiedVersion, "0.45.1");
    assert.equal(report.jujutsu.workingCopySnapshotDisabled, true);
    assert.equal(report.jujutsu.workspaceRoot, realpathSync(repository));
    assert.deepEqual(readFileSync(log, "utf8").trim().split("\n").map(line => JSON.parse(line)), [
      ["--version"],
      ["--ignore-working-copy", "root"],
      ["--ignore-working-copy", "git", "root"],
      ["--ignore-working-copy", "log", "-r", "@", "--no-graph", "-T", 'change_id ++ "\\n" ++ commit_id ++ "\\n"'],
    ]);
  } finally {
    rmSync(fixture, { recursive: true, force: true });
  }
});
