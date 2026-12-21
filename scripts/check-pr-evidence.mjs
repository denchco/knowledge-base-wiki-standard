#!/usr/bin/env node
// Run a copy from the PR base before any code from the proposed revision.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

// GitHub user IDs of authorised maintainers. Update this list by reviewed PR
// when granting write access. An additional maintainer ends solo sign-off.
const maintainers = [16706486];
const sha = /^[0-9a-f]{40}$/;
const normative = /^(?:docs\/spec|profiles|schema)\//;
const dependencies = /^(?:package(?:-lock)?\.json|pyproject\.toml|uv\.lock|\.github\/workflows\/[^/]+\.yml)$/;
const sensitive = /^(?:\.github\/|scripts\/|tools\/|plugins\/|standard-proposals\/|sync\/|\.denchco-standard-snapshot\/|\.wiki-standard\.yaml$|(?:GOVERNANCE|AGENTS|SECURITY)\.md$)/;
const placeholder = /^(?:n\/?a|none|todo|tbd|pending|<[^>]+>|\.{3})[.!]?$/i;

function section(body, heading) {
  const blocks = body.split(/^## +/m).slice(1).map((block) => block.trim());
  const matching = blocks.filter((block) => block.split("\n")[0].trim() === heading);
  return matching.length === 1 ? matching[0].split("\n").slice(1).join("\n").trim() : "";
}

function signedOff({ head, author, comments, reviews, reviewers }) {
  const independent = reviewers.filter((id) => id !== author);
  if (independent.length) {
    const decisions = new Map();
    for (const review of reviews) {
      if (!independent.includes(review.user?.id) || !["APPROVED", "CHANGES_REQUESTED", "DISMISSED"].includes(review.state)) continue;
      decisions.set(review.user.id, review);
    }
    return [...decisions.values()].some((review) => review.state === "APPROVED" && review.commit_id === head)
      && ![...decisions.values()].some((review) => review.state === "CHANGES_REQUESTED");
  }
  const latest = comments.findLast((comment) => comment.user?.id === author && reviewers.includes(author)
    && /^(Approve|Withdraw) [0-9a-f]{40}$/.test(comment.body?.trim()));
  return latest?.body.trim() === `Approve ${head}`;
}

export function checkEvidence({ pr, files, documentation, comments = [], reviews = [], reviewers = maintainers }) {
  const errors = [];
  const head = pr.head.sha;
  if (!sha.test(head) || !files.length) return ["Missing exact PR head or changed paths."];
  const body = (pr.body ?? "").replace(/<!--[\s\S]*?-->/g, "").replaceAll("\r\n", "\n");
  const definitions = !documentation && files.some((file) => normative.test(file));
  const adoption = documentation && files.some((file) => /^(?:\.denchco-standard-snapshot\/|\.wiki-standard\.yaml$)/.test(file));
  const highImpact = definitions || files.some((file) => sensitive.test(file) || dependencies.test(file));
  const automatedUpdate = pr.user.type === "Bot" && pr.user.login === "dependabot[bot]" && files.every((file) => dependencies.test(file));

  if (!automatedUpdate) {
    const required = ["Change", "Evidence"];
    if (definitions || adoption || highImpact) required.push("Migration");
    if (definitions) required.push("Requirements", "Verification");
    if (adoption) required.push("Adoption");
    for (const heading of required) {
      const value = section(body, heading);
      if (!value || placeholder.test(value)) errors.push(`Complete the ${heading} section.`);
    }
    const evidence = section(body, "Evidence");
    const tested = evidence.split("\n").filter((line) => line.startsWith("Tested revision:"));
    if (tested.length !== 1 || tested[0].trim() !== `Tested revision: ${head}`) errors.push("Record the current full PR head under Evidence.");
    const checks = evidence.match(/^Checks: (.+)$/m)?.[1]?.trim();
    if (!checks || placeholder.test(checks)) errors.push("Name the checks and their results.");
    if (definitions) {
      if (!/\bDKBWS-[A-Z0-9-]+-\d{3}\b/.test(section(body, "Requirements"))) errors.push("Identify the affected stable requirement IDs.");
      if (!files.includes("CHANGELOG.md")) errors.push("Record normative changes in CHANGELOG.md.");
      const fixture = files.some((file) => /^fixtures\/|\.test\.mjs$|\/test_[^/]+\.py$/.test(file));
      if (!fixture && !/^Manual only: \S.+/m.test(section(body, "Verification"))) errors.push("Add a fixture or explain the manual verification boundary.");
    }
    if (adoption) {
      const pin = section(body, "Adoption");
      if (!/\bv\d+\.\d+\.\d+(?:-[\w.-]+)?\b/.test(pin) || !/\b[0-9a-f]{40}\b/.test(pin)) errors.push("Identify the exact immutable Standard tag and SHA.");
    }
  }
  if (highImpact && !signedOff({ head, author: pr.user.id, comments, reviews, reviewers })) {
    errors.push("An independent maintainer must approve this revision. A sole owner may sign their own PR with an exact Approve comment.");
  }
  return errors;
}

async function run() {
  const event = JSON.parse(readFileSync(process.env.GITHUB_EVENT_PATH, "utf8"));
  const { number, head, base } = event.pull_request;
  const repo = event.repository.full_name;
  if (!/^denchco\/knowledge-base-wiki-(standard|documentation)$/.test(repo) || !Number.isSafeInteger(number)
    || base.ref !== "main" || !sha.test(head.sha) || !sha.test(base.sha)) throw new Error("Unexpected PR target or commit.");
  const files = execFileSync("git", ["diff", "--no-renames", "--name-only", "-z", `${base.sha}...${head.sha}`], {
    encoding: "utf8", maxBuffer: 16 * 1024 * 1024,
  }).split("\0").filter(Boolean);
  const get = async (route) => {
    const response = await fetch(`https://api.github.com/repos/${repo}/${route}`, {
      headers: { Authorization: `Bearer ${process.env.GH_TOKEN}`, Accept: "application/vnd.github+json" },
      redirect: "error", signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) throw new Error(`Cannot read PR evidence (HTTP ${response.status}).`);
    return response.json();
  };
  const list = async (route) => {
    const values = [];
    for (let page = 1; page <= 20; page++) {
      const batch = await get(`${route}?per_page=100&page=${page}`);
      values.push(...batch);
      if (batch.length < 100) return values;
    }
    throw new Error("Cannot confirm the complete PR evidence history.");
  };
  const pr = await get(`pulls/${number}`);
  if (head.sha !== pr.head.sha || base.sha !== pr.base.sha) throw new Error("The PR head or base has changed.");
  const errors = checkEvidence({
    pr, files, documentation: repo.endsWith("-documentation"),
    comments: await list(`issues/${number}/comments`), reviews: await list(`pulls/${number}/reviews`),
  });
  if (errors.length) throw new Error(errors.join("\n"));
  console.log(`PR evidence checked at ${head.sha} for ${files.length} changed paths.`);
}

if (import.meta.main) await run();
