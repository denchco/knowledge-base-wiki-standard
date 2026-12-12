import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

// Bind each editorial decision to the actual matrix row and its cited register
// entries. Reordering a table or adding an unrelated source needs no new review.
export function reviewInputs(matrix, register) {
  const rows = new Map();
  for (const match of register.matchAll(/^\|\s*(SRC-\d+)\s*\|.*$/gm)) {
    if (rows.has(match[1])) throw new Error("Duplicate source " + match[1]);
    rows.set(match[1], match[0]);
  }
  return matrix.split(/\r?\n/).filter(row => row.startsWith("|") && !/^\|\s*(?:Claim\s*\||[-: ]+\|)/.test(row)).map(row => {
    const [, claim, support] = row.split("|");
    const ids = [...new Set(support?.match(/SRC-\d+/g) ?? [])];
    if (!ids.length || ids.some(id => !rows.has(id))) throw new Error("Unknown or absent claim support: " + claim);
    const bytes = JSON.stringify([row, ...ids.map(id => rows.get(id))]);
    return { claim: claim.trim(), sha256: createHash("sha256").update(bytes).digest("hex") };
  });
}

export function requireEvidenceReview(matrix, register, reviews, today = new Date().toISOString().slice(0, 10)) {
  const inputs = reviewInputs(matrix, register);
  if (!inputs.length || !Array.isArray(reviews) || reviews.length !== inputs.length) throw new Error("The review must cover every current claim exactly once.");
  const seen = new Set();
  for (const { claim, sha256 } of inputs) {
    const review = reviews.find(item => item.claim === claim);
    if (!review || seen.has(claim) || review.sha256 !== sha256) throw new Error("Review changed claim and cited rows: " + claim + " (" + sha256 + ")");
    seen.add(claim);
    const { reviewer, reviewed, assessment } = review;
    if (![reviewer, assessment].every(value => typeof value === "string" && value.trim())
      || !/^\d{4}-\d\d-\d\d$/.test(reviewed) || !Number.isFinite(Date.parse(reviewed))
      || new Date(reviewed).toISOString().slice(0, 10) !== reviewed || reviewed > today) {
      throw new Error("Missing reviewer, assessment or valid review date: " + claim);
    }
  }
}

if (import.meta.main) {
  const read = file => readFileSync(file, "utf8");
  const matrix = read("docs/evidence-matrix.md"), register = read("docs/sources.md");
  if (process.argv[2] === "--inputs") console.log(JSON.stringify(reviewInputs(matrix, register), null, 2));
  else {
    requireEvidenceReview(matrix, register, JSON.parse(read("config/evidence-review.json")));
    console.log("Evidence review records match the claims and cited register entries.");
  }
}
