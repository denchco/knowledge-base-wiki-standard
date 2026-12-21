import { losslessExport } from "./okf-core.mjs";
import { publishLlms } from "./publish-llms.mjs";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { parseDocument } from "yaml";
import { upgradePlan } from "./conformance-lifecycle.mjs";
import { createUpdateReview, checkUpdateReview } from "./wiki-update-review.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const RECIPE = JSON.parse(readFileSync(path.join(ROOT, "migrations/rc14-to-rc15.json"), "utf8"));
const git = (root, ...args) => execFileSync("git", args, { cwd: root, stdio: ["ignore", "pipe", "pipe"] });
const source = (revision, file) => git(ROOT, "show", `${revision}:${file}`);
const identity = (bytes) => ({ sha256: createHash("sha256").update(bytes).digest("hex"), mode: "100644" });
const write = (root, file, bytes) => { mkdirSync(path.dirname(path.join(root, file)), { recursive: true }); writeFileSync(path.join(root, file), bytes); };
const consumerPackage = (revision) => {
  const value = JSON.parse(source(revision, "package.json"));
  value.name = "independent-consumer-wiki";
  value.codexDevServer.serviceId = "independent-consumer-wiki";
  value.codexDevServer.port = 8899;
  return `${JSON.stringify(value, null, 2)}\n`;
};

function fixture(fn) {
  const root = mkdtempSync(path.join(os.tmpdir(), "wiki-update-rc14-rc15-"));
  try {
    const decisions = {};
    for (const component of RECIPE.components) {
      for (const file of component.paths) {
        const applicable = ["frozen-stack", "guarded-graph", "renderer", "consumer-ci"].includes(component.id);
        decisions[file] = { action: applicable ? "exact-file" : "out-of-scope", reason: applicable ? "Fixture selects this reference component." : "Preserve the consumer's own contracts and content." };
        if (!applicable) continue;
        decisions[file].target = file;
        try { write(root, file, source(RECIPE.from.revision, file)); } catch (error) { if (!error.status) throw error; }
      }
    }
    write(root, "package.json", consumerPackage(RECIPE.from.revision));
    decisions["package.json"] = { action: "reviewed-adaptation", target: "package.json", reason: "Apply released scripts while retaining the consumer package identity and managed endpoint.", baseline: identity(consumerPackage(RECIPE.from.revision)), proposed: identity(consumerPackage(RECIPE.to.revision)) };
    const manifest = parseDocument(readFileSync(path.join(ROOT, "fixtures/lifecycle/consumer-old/.wiki-standard.yaml"), "utf8"));
    manifest.setIn(["standard", "version"], "0.1.0-candidate");
    manifest.setIn(["standard", "revision"], RECIPE.from.revision);
    manifest.setIn(["capabilities", "standard_release_tag"], RECIPE.from.tag);
    write(root, ".wiki-standard.yaml", String(manifest));
    write(root, "knowledge/index.md", "# Independent subject\n\n[Finding](concept.md)\n");
    write(root, "knowledge/concept.md", "---\ntype: Concept\ntitle: Local finding\nlocal_extension:\n  source_digest: preserve-exactly\n---\n\n# Local finding\n\nSubject-owned evidence remains qualified.\n");
    write(root, "docs/sources.md", "# Sources\n\nPrivate subject evidence identity and access boundary.\n");
    write(root, "config/wiki-appearance.json", '{"brand":"consumer","defaultWidth":"standard"}\n');
    write(root, "zensical.toml", '[project]\nsite_name = "Independent subject"\nsite_url = "https://wiki.example.org/"\n');
    write(root, "DESIGN.md", "# Consumer design\n\nRetain brand, explicit Standard width and local reader settings.\n");
    git(root, "init", "-q");
    git(root, "add", ".");
    git(root, "-c", "user.name=Fixture", "-c", "user.email=fixture@example.invalid", "commit", "-qm", "Independent consumer baseline");
    fn({ root, decisions, plan: () => createUpdateReview({ targetRoot: root, recipe: RECIPE, decisions }) });
  } finally { rmSync(root, { recursive: true, force: true }); }
}

// Fixture application is deliberately test-local. The production helper has no writer.
function applyFixture(root, review) {
  assert.equal(checkUpdateReview({ targetRoot: root, review }).pass, true);
  for (const file of review.files.filter((file) => file.target)) {
    if (file.proposed === null) rmSync(path.join(root, file.target));
    else write(root, file.target, file.source === "package.json" ? consumerPackage(RECIPE.to.revision) : source(RECIPE.to.revision, file.source));
  }
}

test("rc.14 to rc.15 classifies the complete real release delta and reuses manifest review", () => fixture(({ root, plan }) => {
  const review = plan();
  assert.deepEqual(review.blockers, []);
  assert.equal(review.writesPerformed, false);
  assert.equal(review.applySupported, false);
  assert.equal(review.releaseEvidence, "not-checked");
  assert.equal(review.targetQualification, "not-checked");
  assert.ok(review.componentOrder.indexOf("guarded-graph") < review.componentOrder.indexOf("renderer"));
  assert.ok(review.files.some((file) => file.source === "uv.lock" && file.target));
  assert.ok(review.files.some((file) => file.source === "scripts/check-zensical-runtime.mjs" && file.before === null));
  assert.ok(review.files.some((file) => file.source === "scripts/patch-zensical-runtime.mjs" && file.after === null));
  assert.ok(review.files.some((file) => file.source === "scripts/patch-zensical-runtime.test.mjs" && file.after === null));
  const lifecycle = upgradePlan({ target: root, standardRevision: RECIPE.to.revision, dryRun: true });
  assert.equal(lifecycle.candidate.selection.bootstrapEligible, false);
  assert.ok(lifecycle.manualActions.some((action) => action.path === "/standard/revision"));
  assert.equal(checkUpdateReview({ targetRoot: root, review }).pass, true);
}));

test("bounded fixture applies real additions and deletions while preserving content, evidence and consumer settings", () => fixture(({ root, plan }) => {
  const review = plan();
  const manifestBefore = readFileSync(path.join(root, ".wiki-standard.yaml"), "utf8");
  applyFixture(root, review);
  assert.equal(existsSync(path.join(root, "scripts/patch-zensical-runtime.mjs")), false);
  assert.equal(existsSync(path.join(root, "scripts/patch-zensical-runtime.test.mjs")), false);
  assert.match(readFileSync(path.join(root, "scripts/check-zensical-runtime.mjs"), "utf8"), /3cb411a8/);
  assert.match(readFileSync(path.join(root, "pyproject.toml"), "utf8"), /graphifyy==0\.9\.106/);
  assert.match(readFileSync(path.join(root, "pyproject.toml"), "utf8"), /zensical==0\.1\.1/);
  const pkg = JSON.parse(readFileSync(path.join(root, "package.json"), "utf8"));
  assert.equal(pkg.name, "independent-consumer-wiki");
  assert.equal(pkg.codexDevServer.port, 8899);
  assert.match(pkg.scripts["build:site"], /check:renderer/);
  assert.equal(pkg.scripts["patch:renderer"], undefined);
  assert.equal(readFileSync(path.join(root, ".wiki-standard.yaml"), "utf8"), manifestBefore);
  assert.equal(checkUpdateReview({ targetRoot: root, review, stage: "after" }).pass, true);
  // This bounded regression has no installed environments, browser qualification or pin writer.
  assert.equal(checkUpdateReview({ targetRoot: root, review, stage: "after" }).targetQualification, "not-checked");
  const concept = readFileSync(path.join(root, "knowledge/concept.md"), "utf8");
  assert.match(concept, /local_extension:\n  source_digest: preserve-exactly/);
  assert.match(readFileSync(path.join(root, ".wiki-standard.yaml"), "utf8"), /local_extension: true/);
  assert.match(readFileSync(path.join(root, ".wiki-standard.yaml"), "utf8"), /DKBWS-SEC-001/);
}));

test("local modifications block planning and clean local deviations block exact-file replacement", () => fixture(({ root, plan }) => {
  write(root, "scripts/graphify-update.py", "# Local guarded adapter\n");
  assert.ok(plan().blockers.some((failure) => failure.includes("local changes")));
  git(root, "add", ".");
  git(root, "-c", "user.name=Fixture", "-c", "user.email=fixture@example.invalid", "commit", "-qm", "Consumer-specific adapter");
  const review = plan();
  assert.ok(review.blockers.some((failure) => failure.includes("baseline differs")));
  assert.equal(checkUpdateReview({ targetRoot: root, review }).pass, false);
}));

test("changes after review and unreviewed adaptations fail before implementation", () => fixture(({ root, decisions, plan }) => {
  const review = plan();
  write(root, "docs/assets/wiki.js", "// Change after review\n");
  assert.equal(checkUpdateReview({ targetRoot: root, review }).pass, false);
  decisions["docs/assets/wiki.js"] = { action: "manual-adaptation", reason: "Consumer uses a different search adapter." };
  assert.ok(plan().blockers.some((failure) => failure.includes("no reviewed executable patch")));
}));

test("staged-only changes fail before implementation even if working bytes match", () => fixture(({ root, plan }) => {
  const review = plan();
  const original = readFileSync(path.join(root, "docs/assets/wiki.js"));
  write(root, "docs/assets/wiki.js", "// Staged local change\n");
  git(root, "add", "docs/assets/wiki.js");
  write(root, "docs/assets/wiki.js", original);
  assert.ok(checkUpdateReview({ targetRoot: root, review }).failures.some((failure) => failure.includes("staged changes")));
}));

test("after-stage accepts matching staged results and rejects a stale staged blob", () => fixture(({ root, plan }) => {
  const review = plan();
  applyFixture(root, review);
  git(root, "add", ".");
  assert.equal(checkUpdateReview({ targetRoot: root, review, stage: "after" }).pass, true);
  const proposed = readFileSync(path.join(root, "docs/assets/wiki.js"));
  write(root, "docs/assets/wiki.js", "// Stale staged migration\n");
  git(root, "add", "docs/assets/wiki.js");
  write(root, "docs/assets/wiki.js", proposed);
  assert.ok(checkUpdateReview({ targetRoot: root, review, stage: "after" }).failures.some((failure) => failure.includes("Staged result differs")));
}));

test("partial renderer migration, content changes and unexpected files fail the result check", () => fixture(({ root, plan }) => {
  const review = plan();
  applyFixture(root, review);
  write(root, "scripts/patch-zensical-runtime.mjs", source(RECIPE.from.revision, "scripts/patch-zensical-runtime.mjs"));
  assert.equal(checkUpdateReview({ targetRoot: root, review, stage: "after" }).pass, false);
  rmSync(path.join(root, "scripts/patch-zensical-runtime.mjs"));
  write(root, "knowledge/concept.md", "# Lost evidence\n");
  assert.ok(checkUpdateReview({ targetRoot: root, review, stage: "after" }).failures.some((failure) => failure.includes("Preservation failed")));
  write(root, "unexpected.md", "# Unreviewed content\n");
  assert.ok(checkUpdateReview({ targetRoot: root, review, stage: "after" }).failures.some((failure) => failure.includes("Unexpected consumer files")));
}));

test("incomplete recipes, missing decisions, changed release identity and changed plan bytes fail closed", () => fixture(({ root, decisions, plan }) => {
  const incomplete = structuredClone(RECIPE);
  incomplete.components[0].paths.pop();
  assert.throws(() => createUpdateReview({ targetRoot: root, recipe: incomplete, decisions }), /every changed release file/);
  const missing = structuredClone(decisions);
  delete missing["uv.lock"];
  assert.throws(() => createUpdateReview({ targetRoot: root, recipe: RECIPE, decisions: missing }), /every changed release file/);
  const wrong = structuredClone(RECIPE);
  wrong.to.revision = RECIPE.from.revision;
  assert.throws(() => createUpdateReview({ targetRoot: root, recipe: wrong, decisions }), /tag mismatch/);
  const review = plan();
  review.files.pop();
  assert.throws(() => checkUpdateReview({ targetRoot: root, review }), /Review bytes changed/);
}));

test("traversal and symlink mappings cannot leave the consumer boundary", () => fixture(({ root, decisions }) => {
  decisions["uv.lock"].target = "../uv.lock";
  assert.throws(() => createUpdateReview({ targetRoot: root, recipe: RECIPE, decisions }), /Unsafe review path/);
  decisions["uv.lock"].target = "redirect/uv.lock";
  symlinkSync(os.tmpdir(), path.join(root, "redirect"));
  assert.throws(() => createUpdateReview({ targetRoot: root, recipe: RECIPE, decisions }), /Symlink/);
}));

test("a release rename requires verified removal and addition, even with Git rename detection", () => {
  const home = mkdtempSync(path.join(os.tmpdir(), "wiki-rename-"));
  const consumer = path.join(home, "consumer"), upstream = path.join(home, "upstream");
  function commit(root, tag) {
    git(root, "add", ".");
    git(root, "-c", "user.name=Fixture", "-c", "user.email=fixture@example.invalid", "commit", "-qm", tag);
    git(root, "tag", tag);
    return { tag, revision: git(root, "rev-parse", "HEAD").toString().trim() };
  }
  try {
    for (const root of [consumer, upstream]) {
      mkdirSync(root);
      git(root, "init", "-q");
      git(root, "config", "diff.renames", "true");
      write(root, "old.md", "portable content\n");
    }
    commit(consumer, "v1.0.0");
    const from = commit(upstream, "v1.0.0");
    git(upstream, "mv", "old.md", "new.md");
    const to = commit(upstream, "v1.0.1");
    const plan = paths => createUpdateReview({
      targetRoot: consumer, standardRoot: upstream,
      recipe: { from, to, components: [{ id: "rename", paths, order: 1 }] },
      decisions: Object.fromEntries(paths.map(target => [target, { action: "exact-file", target, reason: "Move content." }])),
    });
    assert.throws(() => plan(["new.md"]), /every changed release file/);
    const review = plan(["new.md", "old.md"]);
    const verify = () => checkUpdateReview({ targetRoot: consumer, review, stage: "after" });
    write(consumer, "new.md", "portable content\n");
    assert.equal(verify().pass, false);
    rmSync(path.join(consumer, "old.md"));
    assert.equal(verify().pass, true);
  } finally { rmSync(home, { recursive: true, force: true }); }
});

// This is a bounded qualification fixture. Only its disposable Git repository is writable.
test("independent Wiki preserves a correction, competing sources and uncertainty through migration and recovery", () => fixture(({ root, plan }) => {
  const read = file => readFileSync(path.join(root, file), "utf8");
  const sample = name => readFileSync(path.join(ROOT, "fixtures/lifecycle/reading-room", name + ".md"), "utf8");
  const commit = title => {
    git(root, "add", ".");
    git(root, "-c", "user.name=Fixture", "-c", "user.email=fixture@example.invalid", "commit", "-qm", title);
  };
  write(root, "config/wiki-appearance.json", JSON.stringify({ schemaVersion: "1.0", accent: "#355c44", appearance: "light", width: "standard" }));
  const claim = "knowledge/site/access.md";
  const register = "knowledge/site/sources.md";
  write(root, ".gitignore", "/site/\n/.cache/\n/graphify-out/\n/GRAPH_REPORT.md\n/docs/assets/\n");
  write(root, "knowledge/index.md", "# Reading room\n\n- [Saturday access](site/access.md)\n- [Notices](site/sources.md)\n");
  rmSync(path.join(root, "knowledge/concept.md"));
  write(root, claim, sample("original"));
  write(root, register, sample("sources").split("| SRC-002")[0]);
  write(root, "docs/index.md", "# Reading room\n\n[Saturday access](access.md)\n");
  write(root, "docs/llms.txt", "# Reading room\n\n- [Access](access/index.md)\n- [Evidence](sources/index.md)\n");
  const manifest = parseDocument(read(".wiki-standard.yaml"));
  manifest.setIn(["roles", "source_register"], "docs/sources.md");
  manifest.set("deviations", []);
  write(root, ".wiki-standard.yaml", String(manifest));
  const project = () => {
    write(root, "docs/sources.md", read(register));
    write(root, "docs/access.md", read(claim));
  };
  project();
  commit("First notice");
  const original = git(root, "rev-parse", "HEAD").toString().trim();
  write(root, claim, sample("corrected"));
  write(root, register, sample("sources"));
  project();
  commit("Correct Saturday opening and retain the earlier notice");
  const consumer = git(root, "rev-parse", "HEAD").toString().trim();
  assert.match(git(root, "show", original + ":" + claim).toString(), /opens at 09:00/);
  function proveCorrection() {
    assert.equal(read(claim), sample("corrected"));
    assert.equal(read(register), sample("sources"));
    assert.equal(read("docs/access.md"), read(claim));
    assert.equal(read("docs/sources.md"), read(register));
    const { report, exportData } = losslessExport({ target: root, strict: true });
    assert.ok(exportData, JSON.stringify(report.diagnostics));
    const files = exportData.bundles[0].files;
    for (const file of files) {
      const bytes = read("knowledge/" + file.path);
      assert.equal(file.raw, bytes);
      assert.equal(file.sha256, identity(bytes).sha256);
    }
    const concept = files.find(file => file.path === "site/access.md");
    assert.equal(concept.frontmatter.local_catalogue_number, "9007199254740993");
    assert.equal(files.find(file => file.path === "site/sources.md").raw, sample("sources"));

    // Run the production enrichment over a minimal extraction, then the actual renderer and publisher.
    write(root, "graphify-out/graph.json", JSON.stringify({ nodes: [{ id: "home", label: "Reading room", source_file: "docs/index.md", community: 0 }], links: [] }));
    execFileSync(process.execPath, [path.join(ROOT, "scripts/publish-graphify-assets.mjs")], { cwd: root });
    const graph = JSON.parse(read("docs/assets/graphify/graph.json"));
    const node = graph.nodes.find(n => n.source_file === "docs/access.md");
    assert.deepEqual(graph.links.filter(e => e.source === node.id && e.relation === "cites source").map(e => e.target).sort(), ["source_src_001", "source_src_002"]);
    execFileSync(path.join(ROOT, ".venv/bin/zensical"), ["build", "--strict"], { cwd: root, stdio: "pipe" });
    const release = publishLlms(root);
    assert.equal(release.pages.length, 3);
    for (const page of ["site/access/index.html", "site/access/index.md", "knowledge/site/access.md"]) {
      const text = read(page);
      for (const value of ["opens at 10:00", "earlier notice said 09:00", "closing time is unknown", "#src-001", "#src-002"]) {
        assert.ok(text.includes(value), page + " lost " + value);
      }
    }
    assert.match(read("site/sources/index.html"), /id="src-002"/);
    assert.match(read("site/access/index.md"), /https:\/\/wiki\.example\.org\/sources\/index.md#src-002/);
    return JSON.stringify(exportData);
  }
  const baseline = proveCorrection();
  const review = plan();
  applyFixture(root, review);
  const inspect = () => checkUpdateReview({ targetRoot: root, review, stage: "after" });
  assert.equal(inspect().pass, true);
  assert.equal(proveCorrection(), baseline);
  write(root, claim, sample("original"));
  assert.equal(inspect().pass, false);
  // Recover only the fixture's reviewed files from its own pre-update commit.
  for (const file of review.files.filter(f => f.target)) {
    if (file.current === null) rmSync(path.join(root, file.target), { force: true });
    else git(root, "restore", "--source=" + consumer, "--", file.target);
  }
  git(root, "restore", "--source=" + consumer, "--", claim);
  assert.equal(git(root, "status", "--porcelain").toString(), "");
  assert.equal(proveCorrection(), baseline);
}));
