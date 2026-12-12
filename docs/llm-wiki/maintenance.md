---
type: Maintenance Guide
title: Maintenance
description: Repeatable standard maintenance cycle.
status: draft
---

# Maintenance

1. Inspect repository and manifest state.
2. Query Graphify where available.
3. Identify canonical and generated surfaces.
4. Register new external evidence before changing normative claims.
5. Add or amend stable requirements, applicability, diagnostics, and migration effects.
6. Update schemas, profile, prompts, LLM context, fixtures, and changelog together.
7. For managed-preview changes, serialize the shared-register reload and live-listener probe, publish the reservation atomically, preserve other services, exact-match all twelve governed registration fields, require the installed LaunchAgent bytes and loaded job to match the generated contract, validate the exact marker, and prove the fail-closed `service:preview` canonical browser handoff. Treat live service status as maintainer-only evidence.
8. Run `npm run verify`.
9. Refresh Graphify explicitly.
10. Inspect Git and Jujutsu state.
11. Before the development turn ends, record all persistent changes from that turn in a JJ commit and prepare a reviewable Git change. Disclose failed or unrun required checks in the commit and final response; never leave turn changes only in the working copy because they were judged insufficiently “substantive.” Do not create an empty commit when the turn changed no persistent files.

## Reference appearance changes

Use the [header and navigation migration guide](../reference/header-controls-migration.md) when changing a control or sidebar selection. Check that the actions have borderless surfaces and remain recognisable. Measure text and icons against their active fill, and keyboard focus against its surrounding surface. Test rest, hover, pointer-down and keyboard focus separately. Exercise a page change and a scroll change so the visible and announced current links agree.

## New prose

Read the mapped `AUTHORING.md` and [writing policy](../spec/writing-style.md) before new original English Wiki prose. Use the ASD-STE100-inspired 80% default as a pragmatic preference. Review changed passages for clear actions, consistent terms and preserved meaning. Keep exact source text, identifiers, required wording and governing-question repetitions intact. Record material exceptions and unreviewed limits honestly.

Static checks prove that the policy reaches new setups and shared instructions. They do not measure a writing percentage or certify ASD-STE100 compliance. Apply the policy prospectively; do not rewrite untouched history or change another consumer's pin.

## Development response navigation

- Resolve the Wiki's configured canonical URL from its manifest or registered managed-preview endpoint. Before displaying a user-facing Human or LLM Wiki destination in a development response, verify that absolute HTTP(S) route against the live service.
- Do not substitute `file://` URLs, IDE or editor URLs, local-filesystem Markdown links, or repository-relative Markdown links for Wiki navigation. If the canonical service or route is unavailable, report that state rather than falling back to a file link.
- Use a plain repository path only to identify an implementation artifact that has no Wiki route, and never present that path as Wiki navigation.
- The checker covers Markdown destinations, entity-decoded HTML `a`/`area` links, and plain GFM-autolinked HTTP(S) text while excluding masked code/comments and images from navigation.
- When a draft response is captured, run `npm run response:links:check -- --base-url <canonical-url>` and add `--managed-live` for a managed local Wiki. That mode requires exact service status, canonical URL equality, and HTTP 200 for every displayed route. It cannot intercept a response the host never exposes, so `STD-VAL-007` remains in force.

## Reader source links

- Use numeric superscript citations whose numbers come from stable source identities, with leading zeroes and full accessible identities retained. Preserve explanatory notes and canonical Markdown.
- Add a stable anchor to every mapped source-register row. Link each visible source identity independently to its exact internal row; link every list member and only the displayed endpoints of a compact range.
- Use a registered primary URL when prose directly links a specifically named official authority, guidance, or publication. Do not turn generic institution names into decorative authority links.
- Run `npm run sources:link` only as an optional, reviewable rewrite, then run `npm run check:source-links`. The canonical and browser gates reject bare or combined identities, wrong rows or fragments, unknown identities, unregistered named-authority URLs, inaccessible links, missing numeric superscripts, and broken destination journeys.

## Canonical governing question

- When one canonical governing question is declared, map its authoritative source and maintain a finite `reader_sources` set in the manifest capability contract.
- Run the exact-text repetition lint after editing any bounded reader source. Every verbatim repetition uses the same governed callout; paraphrases, unrelated quotations, and historical/source records outside the bounded set remain ordinary content.
- Run the built-output browser contract across every discovered repetition route at desktop and mobile widths. Measure all four gaps inside the border and include a wrapped mobile question. If the Wiki has no marked question, record `DKBWS-HUMAN-002` as not applicable. If it declares no canonical question, record `DKBWS-HUMAN-004` as not applicable.

## Consumer-derived proposals

Use the tracked [Standard proposal workflow](standard-proposals.md) for a user-authored consumer improvement that may be reusable. Finish and verify the project-owned implementation first. Preserve its full Git commit, optional JJ identity, pinned Standard revision, bounded evidence, fallback, fixture and migration effects in the canonical proposal record; do not make an ignored Markdown draft authoritative.

Validate direct record states offline as well as command transitions: outcome metadata, prerequisites, exact issue identity, accepted requirements, release state, and adoption state must agree, and workflow-v1 linkage/decision/release/adoption transitions are terminal. Prepare a disposable scrubbed payload and review its exact digest and form revision. The CLI may check and open the governed form but never submits or uploads; final submission remains with the user. Keep issue state separate from explicit maintainer classification and acceptance, keep acceptance separate from immutable release inclusion, and keep release separate from any consumer adoption or pin change. Before release inclusion, require the registry bytes at the exact full revision, strict release-to-registry ancestry, the exact public non-draft immutable release, and exact tag resolution. The one pre-registry bridge is fixed to the existing UK Digital Health `DKBWS-LINK-002` entry and is never a new-work fallback. A closed issue is not acceptance. Record each authorised transition in its own JJ phase and fail closed on missing form, label, marker, provenance, state, registry-revision, ancestry, release, or digest evidence.

Clarification follows the sequential `Question 1 of N` protocol in `AGENTS.md`.

Complete the requested scope before recommending more work. At the end of every development cycle, assess the Wiki's continuing subject, governing question when declared, evidence and content maturity. Prioritise subject content and evidence work; address a failed or unrun required check before optional content work. Include no more than three prioritised Next Steps. Each must fit one follow-up pass and state `Proposed update:`, `Why it matters:` and `Done when:`. Suggestions are recommendations, not continuation authority. Use project status, the validation queue and relevant handoff evidence to exclude completed work. Do not reopen bounded, parked or evidence-blocked work without new evidence, a due scheduled recheck or explicit user instruction. Parked work retains `blocked_by`, `reopen_when` and `last_checked`. If no grounded content update or required follow-up qualifies, state `No further grounded content update is available.` Never invent filler. Check captured drafts with `response:next-steps:check` when available; format checks do not prove grounding or intercept uncaptured responses.

## Check the installed stack

For an explicit Standard update check, run `npm run standard:stack -- check . --json`. Keep the installed release tag and full revision unchanged while comparing the available release. The command makes read-only network requests and never installs, repins or migrates. If verification evidence is unavailable, report that state rather than calling the Wiki current.

An authorised update carries the reviewed tools, dependency locks, configuration and checks together. Preserve local content, deviations and unknown fields. Run complete target verification before recording adoption. First builds select the latest verified immutable release with `npm run standard:stack -- resolve --json`; a development commit is not an automatic fallback.

## Review a changed claim

Read the full claim, cited source entries, evidence state and limits together. Check the underlying evidence when available. State what remains unverified, including any restricted evidence you could not inspect.

Run `node scripts/check-evidence-review.mjs --inputs` to see the identities of the current claims and their support. After review, record the exact claim and digest, reviewer, date and assessment in `config/evidence-review.json`. Keep the previous review until you have evaluated the change. Run `npm run check:canonical-content`. The check detects stale assessments. It cannot judge whether the source supports the claim.
