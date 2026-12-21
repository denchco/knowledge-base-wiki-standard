---
name: denchco-kb-wiki-standard
description: Audit, instantiate, validate, or upgrade an OKF-compatible DenchCo Knowledge Base Wiki.
---

# DenchCo Knowledge Base Wiki Standard

## Select the workflow

- **New Wiki.** A request to create a Wiki from `https://github.com/denchco/knowledge-base-wiki-standard` goes straight to `prompts/instantiate-wiki.md` in the trusted Standard checkout. For older resolver checkouts that import YAML at startup, run `npm ci` first. Use `npm run standard:stack -- resolve --json` to verify the latest published immutable release, exact commit and successful Verify run. Read the selected revision and install its frozen locks there. Never substitute branch HEAD. Use the independent starter and the user's subject. Keep a blank start free of invented evidence.
- **Check for updates.** In the trusted checkout with its locked npm dependencies installed, run `npm run standard:stack -- check <wiki> --json`. Report the relation and both identities. The check leaves the pin and files untouched. It cannot prove local file integrity or conformance.
- **Authorised update.** Follow `prompts/update-wiki.md` at the chosen release. Compare the complete file inventory with `npm run wiki:update:review` when the exact recipe exists. Review additions and removals, including both sides of a rename. Preserve the corpus, evidence, unknown fields, deviations, stronger controls and local settings. Qualify the target and its rollback before recording adoption. Release, publication and deployment each need their own authority.

## Audit the target

Read its `AGENTS.md`, manifest, declared specification, selected profile, `DEPENDENCIES.md`, LLM entry point and status in the prescribed order. Use mapped roles. The pinned Standard governs conformance. Local policy can impose stronger rules. Follow Graphify queries with its report and canonical sources when recall is weak. Read the mapped writing policy (`AUTHORING.md` by default) before original Wiki prose. Apply the adopted ASD-STE100-inspired 80% preference prospectively. Preserve source meaning, exact quotations and uncertainty.

Use the pinned CLI from a trusted checkout. `conformance:inspect` maps content. `conformance:validate -- <wiki> --strict --json` checks the manifest and OKF, including guidance. `conformance:diff` compares declarations. `conformance:init-plan` and `conformance:upgrade-plan` only plan. Keep an inferred audit separate from a project-owned claim.

Run the target's complete verification. Compare `conformance:full-report` with the strict result, applicable obligations and current evidence. Investigate disagreements. Do not accept an invalid manifest, stale receipt, expired waiver or unproved exemption as a pass. Distinguish failed, manual and unrun checks. Only the mapped OKF bundle defines concepts. Verify round trips against original bytes.

For applicable reader surfaces, verify saved preferences, the Wide default, mobile layout, keyboard operation, the exact governing question and accessible numeric citations to registered rows. Check live Markdown discovery, graph sources and reader pages against the same evidence. Leave citation-free and subject-empty cases free of invented claims. Follow the pinned specification for exact proof lists.

## Maintain and finish

For a reusable user contribution, first verify and commit the consumer work. Follow the pinned proposal guide and `npm run standard:proposal` for one tracked record under `standard-proposals/` with the full Git commit and pinned Standard revision. Scrub the disclosure, approve the exact payload and form, then reconcile the marker before opening the form. The user submits it. Stop on ambiguous evidence. A closed issue cannot establish acceptance. Verify the registry before recording decisions. Keep issue, decision, release and adoption in separate JJ commits.

Use live canonical HTTP(S) URLs for Wiki navigation. Check the captured draft with `response:links:check` and use `--managed-live` for a registered local endpoint. Verify the exact service identity. Use `service:preview` for handoff. Report unavailable routes without substituting file links.

For `standard-production`, treat `DKBWS-PROV-001` as a maintenance-workspace and development turn obligation: use Git-interoperable history and colocated Jujutsu at the same repository root. Before ending every turn that changed persistent repository files, run the complete applicable verification and read-only maintainer provenance check, inspect Git and Jujutsu state, and commit that turn's changes in Jujutsu before the final response. Disclose failed or unrun checks in the commit and response instead of leaving the changes only in the working copy. Do not apply a subjective “substantive work” threshold, and do not create an empty commit for a no-change turn. Use distribution/CI mode only for an explicitly Git-only checkout; it reports Jujutsu maintainer provenance as not checked and must not be described as a maintainer-workspace pass. Portable Core remains Git-only compatible.

When material information is genuinely missing, ask one sequential question using `Question 1 of N`; revise `N` after each answer. Do not ask for choices already resolved by the manifest, target evidence, or a reversible standard default.

Complete the requested scope before recommending more work. At the end of every development cycle, assess the Wiki's continuing subject, governing question when declared, evidence and content maturity. Prioritise subject content and evidence work; address a failed or unrun required check before optional content work. Include no more than three prioritised Next Steps. Each must fit one follow-up pass and state `Proposed update:`, `Why it matters:` and `Done when:`. Suggestions are recommendations, not continuation authority. Use project status, the validation queue and relevant handoff evidence to exclude completed work. Do not reopen bounded, parked or evidence-blocked work without new evidence, a due scheduled recheck or explicit user instruction. Parked work retains `blocked_by`, `reopen_when` and `last_checked`. If no grounded content update or required follow-up qualifies, state `No further grounded content update is available.` Never invent filler. Check captured drafts with `response:next-steps:check` when available; format checks do not prove grounding or intercept uncaptured responses.
