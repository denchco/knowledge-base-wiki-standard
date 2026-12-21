---
type: Conformance Specification
title: Conformance
description: How implementations make and prove claims.
status: draft
---

# Conformance

## Claim contents

A conformance claim MUST state:

- standard version and immutable revision where released;
- canonical standard source, pinned independently of the explanatory documentation site;
- selected profile;
- role-to-path mappings;
- capability states;
- tracked proposal identifiers and lifecycle states when Standard-change intake applies;
- deviations and waivers with reasons;
- last verification result and environment;
- manual checks that remain outstanding.

The candidate catalogue records each requirement's stable ID, normative statement, applicability, and verification method. Machine diagnostics add code, severity, message, location, and remediation when a check can provide them. Introduction/deprecation metadata is not yet a catalogue field and MUST NOT be claimed until a versioned catalogue schema adds it.

The selected profile is an exhaustive requirement closure. A formal report MUST enumerate every inherited requirement ID and MUST NOT silently omit an element because the target uses another renderer, path layout, parser, or runtime adapter. Normative outcomes are absolute when applicable; implementation identity is not. A consumer-specific algorithm, route name, corpus count, or example remains evidence unless the catalogue deliberately makes it normative. Conditional absence is recorded as `not-applicable` with its predicate evidence, while unavailable proof remains `not-checked` or fails an asserted claim.

The conformance kit contains positive and negative fixtures. A source/configuration assertion cannot prove browser-visible behaviour; rendered claims require built-output browser checks. In particular, `DKBWS-HUMAN-002` passes only when computed governing-question rail and text colours both equal the runtime-resolved active accent at each supported verification viewport and an ordinary quotation remains neutral. Measure the four distances from the inside border to the question paragraph box. They must be equal and positive on desktop and when the question wraps on mobile. An earlier receipt that proves only presentation lacks this geometry evidence. `DKBWS-HUMAN-004` additionally requires an authoritative question mapping, an exact-text scan over the declared bounded reader set, and desktop/mobile browser proof on every route where that question repeats; paraphrases and records outside the bounded reader set remain neutral controls. `DKBWS-HUMAN-001` requires built-output proof of status-free default navigation with intact page titles, section controls and accessibility. `DKBWS-LINK-002` requires source lint, renderer fixtures, independent citation accounting across all built reader pages, and browser checks of every citation-bearing reader route. Each numeric superscript must retain its full accessible source identity, accept keyboard focus, and reach the exact mapped source-register row at desktop and mobile widths. The built-output check MUST compare rendered citations with canonical source expectations so a missing renderer or missing link cannot produce an empty passing result.

`DKBWS-DESIGN-001` requires source and runtime fixtures plus browser evidence for layout, initial defaults, saved preferences and appearance. Under the reference adapter, tests MUST exercise a fresh reader with no appearance configuration or saved preference, valid saved Standard and Wide choices, invalid and unavailable storage, and an explicit configured Standard default. Tests must preserve saved-choice precedence through navigation, reload and viewport changes, while proving Wide as the unconfigured desktop fallback and containment on mobile. Optional appearance configuration must preserve readable colours and native palette behaviour when present; its absence must not remove baseline width verification.

For `DKBWS-DESIGN-002`, include the title and article text positions in `browser-header-reflow`. Compare them in Chromium and WebKit before and after the sidebar breakpoint, while scrolling and after a width change. Test a different logo aspect ratio. Include a displaced title as a negative control.

In both engines, test the header with and without `mobile_title`. At the default text size, check the visible Wiki name at 599 and 600 CSS pixels. Confirm that assistive technology receives the full name at both widths. Check that scrolling still shows the page title.

For the borderless revision of `DKBWS-DESIGN-002`, record `browser-header-surface` after Chromium and WebKit check all four border widths, visible identifying text or icons, their contrast against the active fill, and the separate keyboard focus indicator against its actual surround. Exercise rest, hover, press and keyboard focus in both appearances, including mobile controls and selected Wide. Compare the resting action fill with the menu selections and secondary Wiki surfaces in each appearance. For a configured brand, check the darker variant against its text and the sidebar. Record `browser-header-tones` when the rendered state fills follow the configured hue family and stay neutral for a grey seed. Test the shared adapter with contrasting seeds and repeat the check on the adopting Wiki’s actual header. Earlier receipts retain their original meaning.

`inspect` and `validate` are wholly read-only. `verify` MUST leave canonical inputs unchanged, but MAY rebuild declared derived outputs in deterministic paths so freshness can be proved. A project MUST list those derived paths; unexpected worktree changes fail verification. Upgrade remains a separate explicit, reviewable operation.

For `DKBWS-UPDATE-002`, conformance validates every tracked proposal and the Standard acceptance/release registry against their pinned schemas and direct lifecycle-state invariants. It proves immutable implementation provenance; null/non-null state metadata; preparation, approval, issue-linkage, decision, release, and adoption prerequisites; terminal transition refusal; unique proposal identifiers and hidden markers; deterministic payload bytes and SHA-256 approval binding; sanitized public content; exact issue linkage; explicit decision; and later adoption separation. A release result additionally resolves and reads registry bytes at the exact full `registryRevision`, proves that revision strictly descends from the recorded release revision, requires a matching public release with the exact tag, `draft: false`, and `immutable: true`, and resolves the tag to the exact release revision. `pre-registry-local-history` is valid only for the one immutable UK Digital Health `DKBWS-LINK-002` bridge encoded by workflow v1; it is not available to new work. A closed issue is never acceptance evidence. Proposal validation and verification perform no remote writes, and repeated read-only checks leave no Jujutsu working-copy change.

For `DKBWS-PROMPT-001`, shared instructions and bootstrap templates must preserve the development-cycle cadence, continuing-subject assessment, content-first priority, required-check precedence and cycle guard. Captured-response fixtures must accept one to three prioritised items with `Proposed update:`, `Why it matters:` and `Done when:`, and the explicit no-update outcome. They must reject absent outcomes, missing fields, excessive or unordered items and the superseded conditional-only instruction policy. These fixtures prove propagation and response shape, not evidence grounding, useful priorities or interception of uncaptured host output.

For `DKBWS-PROMPT-002`, conformance requires the exact `development_response_links: live-wiki` capability, an absolute HTTP(S) `human_wiki_url`, managed root/starter instruction parity, and positive/negative response-link fixtures. A captured response passes only when every navigable Wiki destination uses the configured origin and no file or editor link substitutes for a rendered route; fixtures cover inline/reference/autolink Markdown, entity-decoded HTML `a`/`area` links, and plain GFM-autolinked HTTP(S) text, with code, comments, and images held as negative controls. For a managed local URL, `--managed-live` also requires complete exact service status, equality with the registered canonical origin, and HTTP 200 from every displayed Wiki route. Repository verification cannot inspect an uncaptured conversational response, so host-level pre-send enforcement remains the explicit `STD-VAL-007` adapter boundary rather than an inferred guarantee.

For `DKBWS-RUNTIME-002`, fixtures prove exact comparison of all twelve governed registry fields, byte identity of the installed service definition, the loaded job, static-marker identity, component-by-component status failure, exact canonical-URL equality, browser-opener failure, and a fail-closed `service:preview` handoff. Complete maintainer verification then runs live `service:status`; only that maintainer gate supplies current managed-service evidence. Distribution/CI mode records both `DKBWS-RUNTIME-002` and `local_service` as `not-checked` because it does not own or load the user's persistent service.

## Formal claims and adoption audits

Formal conformance and inferred adoption evidence are different report modes:

- **formal claim mode** validates the project's own manifest, selected profile, declared deviations, waivers, and evidence;
- **adoption audit mode** proposes role mappings and reports observed capabilities, evidence paths, and confidence without inventing a claim or changing the target.

A missing manifest therefore fails a formal DenchCo claim, but it does not erase useful adoption evidence. Inferred mappings MUST require human review before they become canonical. A legacy label, prose exclusion, or absent capability MUST NOT be silently converted into a waiver.

## OKF v0.2 boundary

OKF portability and DenchCo profile conformance are related but distinct claims. The OKF v0.2 hard-conformance boundary is deliberately small:

1. every non-reserved `.md` concept has parseable YAML frontmatter;
2. every concept has a non-empty `type`;
3. reserved `index.md` and `log.md` files follow their defined structures.

Missing optional metadata, unknown concept types, unknown producer fields, broken concept links, and missing index files MUST NOT make an OKF bundle nonconformant. When provenance, trust, lifecycle, or attestation metadata is supplied, the validator reports deviations from the v0.2 conventions as warnings. DenchCo `--strict` validation promotes those warnings to a failing command without misrepresenting the underlying OKF portability result.

### OKF source and timestamp migration

`DKBWS-OKF-001` now resolves OKF v0.2 through the immutable specification and relocation evidence in [the source register](../sources.md#src-002), with machine-readable identity in `config/okf-source-lock.json`. The canonical and frozen specifications retrieved on 7 September 2026 have identical hashes; the old location is nevertheless explicitly superseded. An unpinned version label cannot date an earlier content change.

The optional timestamp fields are `sources[].last_modified`, both bounds of shared and per-source `usage_window`, `generated.at`, every `verified.at`, and `stale_after`. DenchCo's schema and validator accept extended ISO datetimes with seconds, optional fractional seconds, and `Z` or a signed `HH:MM` offset. They reject date-only values, absent offsets, impossible calendar dates, and invalid clock or offset components. Usage windows compare instants after offset conversion. Staleness is evaluated at `00:00:00Z` on the reported `evaluationDate`; `--date YYYY-MM-DD` selects that reproducible day boundary. It is not a live freshness monitor.

These remain guidance diagnostics in portability mode, as specified by upstream section 11. `--strict` fails on the warnings. Log headings and DenchCo manifest deviation dates retain their date-only contracts; unknown local fields are never guessed to be timestamps.

Migration MUST preserve source precision. Where an instant and its offset are evidenced, record that datetime. Where only a date is known, retain it with a documented deviation, or move it through a reviewed edit to an explicitly local date/precision extension and omit the optional timestamp. Do not append an invented midnight or offset to real evidence. Validation, export, and upgrade planning perform no such rewrite. The synthetic conforming fixture uses defined UTC instants; separate legacy-date and local-extension fixtures prove lossless preservation and strict diagnostics. Canonical knowledge already contained valid offset datetimes and required no timestamp fabrication.

The source-lock schema requires identity and retrieval fields; offline checks verify structure and register agreement. The recorded SHA-256 values were computed from the retrieved immutable raw files. An offline schema pass does not re-fetch or independently prove those remote bytes. A changed upstream digest reopens `STD-VAL-001` for comparison and review before changing the supported lock.

Every DenchCo manifest MUST map `roles.okf_bundle` to one repository-relative directory. A bare OKF directory MAY be inspected without a DenchCo manifest, but the result is not a DenchCo profile claim.

## Read-only CLI

The canonical commands are:

```sh
npm run --silent conformance:inspect -- [target] --json
npm run --silent conformance:validate -- [target] --json
npm run --silent conformance:export-okf -- [target]
npm run --silent conformance:diff -- [target] --json
npm run --silent conformance:upgrade-plan -- [target] --json
npm run --silent conformance:init-plan -- [target] --profile standard-production --json
node scripts/full-profile-report.mjs --target [target] --receipt output/verification/receipt.json
npm run conformance:test
```

`inspect` returns observations even when errors exist. `validate` exits `1` for hard errors, or for warnings when `--strict` is selected. Both accept `--date YYYY-MM-DD` so freshness results can be reproduced. Exit code `2` is reserved for invalid CLI usage or tool failure.

`export-okf` emits a deterministic, lossless JSON rendition to standard output. It includes parsed frontmatter, the Markdown body, the exact source text, and a SHA-256 digest for each file. This proves that unknown OKF extension fields and lexical source survive the tool boundary. The JSON rendition is a tooling/MCP interchange envelope, not a replacement OKF distribution unit: canonical OKF remains a Markdown directory distributed directly, through Git, or in a tar/zip archive.

No command above modifies the target. A caller MAY redirect export output to a new artifact; the CLI never selects or overwrites an output file itself.

The full-profile report builder consumes `schema/verification-receipt-v1.json`. A receipt names the selected profile, evaluation date, environment, canonical-input mutation result, and explicit gate results with evidence references. An absent gate remains `not-checked`; a successful command does not implicitly pass requirements that its receipt does not name. The report builder materializes an explicit result for every inherited requirement and every required proof, so missing evidence cannot make an obligation disappear. `DKBWS-PROV-001` accepts only the read-only maintainer-mode provenance receipt with both Git and Jujutsu passing plus a successful instruction/helper gate for the development-turn commit rule, and `DKBWS-SEC-001` requires all four subcontrols. The generated report distinguishes complete evaluation from a conformant outcome and validates itself against `schema/conformance-report-v1.json` before emission. The reference paths `output/verification/receipt.json` and `output/verification/conformance-report.json` are reserved for those two schema-valid artifacts; an ad hoc project summary at either path is a failing fixture, not partial evidence.

### Verification boundaries

Under `DKBWS-VERIFY-002`, an invalid manifest prevents a conformant verdict. When a receipt supplies a local file digest, verification checks that exact file inside the target. A missing, replaced or changed file invalidates the evidence. Regenerate the receipt after a rebuild. A waiver must still be valid on the evaluation date. An expiry on that date has already taken effect. A future review date supplies no current review. A declared exemption cannot erase a failed control.

Under `DKBWS-EVID-002`, record how the cited material supports the claim and what it leaves uncertain. The reference implementation binds the reviewer, assessment and review date to the exact matrix row and cited register entries. Its automated check detects changes to those records. The reviewer remains responsible for meaning. Equivalent evidence records can use another storage format.

For `DKBWS-OKF-002`, the mapped bundle boundary takes precedence over generated-directory names nested inside it. The raw export preserves the original UTF-8 text including a byte order mark. The digest covers the original bytes. Use the raw field for reconstruction. In the parsed view, an integer outside JavaScript’s safe integer range uses decimal text.

### Proof accounting and receipt migration

Each gate result or manual check uses `proofs` to name the semantic obligations its evidence establishes. The result's status and evidence apply only to those named proofs. Proof names describe verification scope, not a command, renderer, path or gate ID. A consumer MAY use different commands and split proofs across gates. A manual check MAY supply a proof when its recorded observations cover the same scope. Neither adapter may label a source check as browser evidence.

Every applicable proof MUST have explicit passing evidence before its requirement can pass. A failed contribution makes the requirement fail even if another contribution passes. A missing proof remains `not-checked` and appears in `proofResults` and `outstandingManualChecks`, including when another proof of that requirement failed. That evaluation remains incomplete. Unqualified legacy PASS results cannot fill missing proofs. Required capability results inherit their mapped requirements' incomplete or failed state; the `browser_verification` capability also depends on the selected rendered requirements. Omitting a required capability declaration or using the wrong exact value cannot produce conformance. The global canonical-mutation guard must pass for every profile: an unchecked guard leaves verification incomplete, a failed guard prevents conformance, and a PASS with changed canonical paths is an invalid receipt.

The current proof catalogue is:

| Requirement | Required proof names |
| --- | --- |
| `DKBWS-CORE-001` | `canonical-source` |
| `DKBWS-CORE-002` | `manifest` |
| `DKBWS-OKF-001` | `okf-validation`, `source-identity`, `lossless-fixtures` |
| `DKBWS-OKF-002` | `lossless-fixtures` |
| `DKBWS-OKF-003` | `bundle-mapping` |
| `DKBWS-EVID-001` | `source-register` |
| `DKBWS-EVID-002` | `evidence-review` |
| `DKBWS-HUMAN-001` | `strict-build`, `http`, `browser-navigation` |
| `DKBWS-HUMAN-002` | `browser-presentation`, `browser-question-insets` |
| `DKBWS-HUMAN-004` | `source-consistency`, `browser-repetitions` |
| `DKBWS-LLM-001` | `agent-contract` |
| `DKBWS-LINK-001` | `source-links` |
| `DKBWS-LINK-002` | `source-links`, `renderer-fixtures`, `built-citations`, `browser-citations` |
| `DKBWS-GRAPH-001` | `publication`, `browser-2d`, `browser-3d` |
| `DKBWS-DESIGN-001` | `design-source`, `design-fixtures`, `browser-layout`, `browser-defaults`, `browser-saved-preferences`, `browser-appearance` |
| `DKBWS-DESIGN-002` | `header-source`, `header-fixtures`, `browser-chromium`, `browser-webkit`, `browser-header-interaction`, `browser-header-reflow`, `browser-header-surface`, `browser-header-tones` |
| `DKBWS-RENDER-001` | `dependencies`, `browser-network` |
| `DKBWS-PROV-001` | `turn-policy`, plus the separate maintainer workspace receipt |
| `DKBWS-VERIFY-001` | `toolchain`, `canonical-mutation`, plus agreement with the receipt's canonical-mutation result |
| `DKBWS-VERIFY-002` | `report-fixtures` |
| `DKBWS-RUNTIME-001` | `canonical-http` |
| `DKBWS-RUNTIME-002` | `service-fixtures`, `live-service` in maintainer mode |
| `DKBWS-PROMPT-001` | `policy-source`, `policy-fixtures` |
| `DKBWS-PROMPT-002` | `policy-source`, `response-fixtures` |
| `DKBWS-UPDATE-001` | `lifecycle-fixtures` |
| `DKBWS-UPDATE-002` | `record-validation`, `lifecycle-fixtures`, `approval-fixtures`, `release-fixtures`, `remote-write-fixtures` |
| `DKBWS-RELEASE-001` | `immutable-release`, `migration-notes` |

`DKBWS-SEC-001` retains its four separately evidenced subcontrols instead of generic proof labels. A `DKBWS-PROV-001` gate cannot replace the separate read-only maintainer workspace receipt; that result appears as `maintainer-workspace` in the report. Distribution mode cannot supply `live-service` or maintainer Jujutsu proof. A validated manifest waiver or `not-applicable` record retains its explicit status across the affected proof results. Absence of a capability, source citation or governing question does not automatically create such a record. Subject-empty and citation-free fixtures must remain neutral and must not invent content to satisfy a check.

Consumers must update their receipt adapters when adopting this proof catalogue. Existing v1 receipts remain readable, but a generic PASS without `proofs` becomes `not-checked`. Rerun each applicable check and name only the proofs its evidence establishes. Do not add the full proof list to an old summary without performing the missing checks. Consumers pinned to a historical release retain that release's contract until a separately authorised adoption; historical receipts and releases are not rewritten.

When Standard Production selects `standard_change_intake`, the full-profile receipt MUST include an explicit `DKBWS-UPDATE-002` gate result. A manifest declaration alone cannot pass it; absent proposal-schema, direct-state/terminal-transition, payload-binding, exact registry-revision/ancestry, public immutable-release, historical-bridge, disclosure, and remote-write-negative evidence remains `not-checked`.

When a Human-and-Agent profile selects `development_response_links: live-wiki`, the full-profile receipt MUST include an explicit `DKBWS-PROMPT-002` result. Capability declaration alone cannot pass it; absent canonical-URL validation, instruction parity, Markdown/HTML/plain-GFM response-lint fixtures, or `--managed-live` identity and route evidence remains `not-checked`.

When Standard Production selects `local_service`, the full-profile receipt MUST include an explicit maintainer-only `DKBWS-RUNTIME-002` result from live `service:status`. Static fixtures are necessary but do not substitute for the current exact registration, installed job, loaded job, identity marker, and canonical URL. Distribution/CI receipts deliberately leave this requirement and capability `not-checked` alongside maintainer Jujutsu provenance.

## Immutable release stack checks

`npm run standard:stack -- resolve --json` reports the latest eligible published, non-draft, native-immutable Standard release. Semantic version ordering includes prereleases such as `rc.8`. The resolver binds the exact tag to a full SHA and requires successful trusted `Verify` push/main evidence at that SHA. The latest applicable run and attempt must succeed. If evidence is unavailable or unsuccessful, resolution fails without substituting an older release or default-branch HEAD.

`npm run standard:stack -- check <wiki>` reads the target manifest and compares its immutable identity with that release. Resolve and check make no repository changes, installations, pin updates or migrations. Their schema-valid report records release/CI identities, observation time and a bounded set of exact-revision file digests. Those digests do not prove a complete consumer implementation. Current vulnerability clearance remains not checked by these commands.

Each release supplies the tool pins, dependency locks, configuration contracts and verification implementation for its frozen stack. Use frozen installation; do not upgrade dependencies during a first build or availability check. Preserve target content, explicit configuration and deviations. A later migration requires explicit authority, compatibility review, retained unknown fields and complete selected-profile verification. A historical passing release does not waive a failing current audit.

## Lifecycle diff and plans

`diff` compares a consumer manifest with this candidate's manifest, selected profile, inherited requirement set, and normative requirement catalogue. Candidate inputs are read from the exact candidate commit named in the result, and the result records their hashes so a later review can establish exactly which Standard material informed the comparison. It MUST distinguish a candidate upgrade from an attempted downgrade or an unparseable version relation. It MUST retain unknown or superseded deviation IDs for manual migration rather than deleting them.

Lifecycle identity comprises Standard name, canonical source, version label, and immutable revision. For the same name and source, the tool resolves revision commits and compares ancestry independently of the version relation. It then loads the consumer-pinned manifest, profile inheritance, and requirement catalogue from that revision and reports introduced or removed requirement IDs. A missing or unresolved revision, consumer-newer or diverged ancestry, inconsistent version/revision pair, or same-version older revision produces an explicit manual blocking action. A source mismatch prevents automatic version planning.

`upgrade` is planning-only in the candidate and MUST reject calls without `--dry-run`. Its JSON-patch-style review plan contains:

- a SHA-256 precondition for the exact consumer manifest inspected;
- `test` operations before any proposed replacement;
- only changes that are deterministic and do not alter the selected profile;
- separate manual actions for role, capability, OKF-version, deviation, and profile decisions;
- an explicit preservation list covering roles, capabilities, deviations, unknown OKF fields, and canonical Markdown;
- `applySupported: false` and `writesPerformed: false`.

There is deliberately no apply command in this candidate. Applying a reviewed plan is a later, separately authorized implementation workflow with complete verification and an end-of-development-turn Jujutsu commit.

`init` is also planning-only and MUST reject calls without `--dry-run`. By default, it uses the verified immutable release selected by the stack resolver. It derives a proposed manifest, role layout, requirement set, and staged implementation sequence from that release’s canonical instantiation prompt and selected profile. It does not copy a full template. Existing paths are reported as `preserve-and-review`; absent paths are classified as `propose-render`, `propose-author`, or `propose-adapt`; and no directory or file is created. Missing material context is surfaced through the canonical sequential `Question 1 of N` protocol.

The initialization layout is governed by `starter/starter.yaml`. It classifies subject-empty templates, target-authored content, and implementation files that require adaptation from the pinned release. With no bootstrap context, the planner's first unresolved input is the research-topic-seed-versus-subject-empty choice. A complete implementation records the verified release tag, immutable Standard revision and dated selection evidence, reserves a conflict-free loopback Wiki URL, and defaults deployment to none; these routine values are not user questions. The plan loads its manifest, profile, requirement catalogue, prompt, and starter from that exact revision, so an explicit tag is resolved to a commit rather than relabeling current working-tree content. An explicit offline or development `--standard-revision` plan is always labelled as an unverified release selection. Use default live resolution to establish a verified selection. It can inspect historical source without acquiring default production authority. The read-only planner records seed inspection and managed loopback reservation as pending automatic resolutions rather than fetching arbitrary material, emitting a fake URL, or claiming readiness to render. Persistent reservation includes the shared-register check, live-listener preflight, project-owned static identity marker, platform user-service adapter, fail-closed status, and exact canonical browser handoff required by `DKBWS-RUNTIME-002`; a port-zero verification server proves only `DKBWS-RUNTIME-001`. The implementation agent inspects a supplied seed before deriving or asking for purpose details, and asks for an accent choice using an evidenced candidate or `#0b7285`. The Standard's `docs/`, `knowledge/`, evidence, dogfood, fixtures, documentation deployment, maintainer-only `sync:documentation:*` commands, and `verify:workspace` remain reference-only unless a consumer independently declares the corresponding capability.

Canonical schemas are versioned in this standard repository. The documentation site mirrors public discovery endpoints under <https://denchco.github.io/knowledge-base-wiki-documentation/schema/>, but conformance validation uses schemas from the pinned local standard checkout or release artifact and does not require network access to that mirror.

## Diagnostics and reports

Machine reports conform to `schema/conformance-report-v1.json`. Every diagnostic has a stable code, severity, message, and—where applicable—a requirement ID, repository-relative file, line, field, and remediation. Reports distinguish:

- `okf.conformant`: the OKF v0.2 portability result;
- `manifest.valid`: the DenchCo manifest result;
- `requirementResults`: checks that are passed, failed, waived, not applicable, or not checked by this CLI;
- `summary.profileComplete`: whether every requirement in the selected profile has evidence from the complete verification pipeline.

An OKF/manifest-only run MUST report unimplemented browser, renderer, graph, runtime, security, and release checks as `not-checked`; it MUST NOT infer full profile conformance from the absence of errors in its narrower scope.

`DKBWS-PROV-001` combines a read-only Git/Jujutsu workspace probe with an executable instruction/helper fixture. The probe MUST establish a supported Git version and repository root, a reference-qualified `jj` version, a Jujutsu workspace and Git store colocated with that same root, and a readable current change while disabling working-copy snapshotting. The fixture MUST prove that the shared agent instructions and consumer starter use the same end-of-development-turn boundary, that a changed turn records a JJ commit after verification and state inspection, that failed verification is disclosed rather than used to leave changes uncommitted, and that a clean turn creates no empty commit. Command-output normalization removes only the terminal record delimiter; it must not trim filesystem-significant spaces from a repository path.

Repository state cannot reconstruct conversational turn boundaries by itself. A historical claim therefore also requires reviewable turn-commit history; the automated gate proves the workspace and enforced mechanism, not that an unobserved past agent followed it. A Git-only release archive or CI checkout may select the explicit distribution mode; that result is `not-checked` for Jujutsu maintainer provenance and MUST NOT be promoted to a full maintainer-workspace pass.

Formal requirement results use this algorithm:

- `pass`: the requirement applies and sufficient evidence satisfies it;
- `fail`: the requirement is mandatory or claimed and evidence contradicts or incompletely satisfies it;
- `waived`: the manifest names the applicable requirement, authority, rationale, and review or expiry state;
- `not-applicable`: the selected profile and project facts make the requirement irrelevant;
- `not-checked`: this validator did not execute the required check.

A manifest deviation with `status: waived` MUST name a non-empty `authority` and MUST carry at least one explicit ISO date: `expires` or `reviewed_at`. `pending`, `deviates`, and `not-applicable` records MAY use those lifecycle fields but do not inherit the waiver-only requirement.

Adoption-audit capability observations may additionally use `not-implemented` when a relevant optional capability is absent and no claim is made for it. `not-implemented` is never a substitute for `fail` after a formal profile makes the capability mandatory.

Every adoption audit MUST declare bounded `HIGH`, `MEDIUM`, or `LOW` confidence for the inferred audit, profile assessment, role mappings, capabilities, and requirement observations. Confidence qualifies inference strength; it never changes a status or converts inferred evidence into a formal claim.

`HIGH` means direct inspected or probed evidence with little interpretive ambiguity; `MEDIUM` means a bounded inference or absence finding from scoped inspection; `LOW` means provisional evidence that needs further inspection before adoption.

`DKBWS-SEC-001` remains one portable-core obligation but produces separately reportable subcontrols: `secrets-and-authorization`, `personal-and-confidential-data`, `copyright-licensing-and-retention`, and `untrusted-and-generated-content`. An aggregate pass requires all applicable subcontrols to pass.

Renderer adapters publish a tested compatibility range; each implementation still records one exact pin. Graph-publication adapters similarly declare a schema version and migration path. Validators MUST inspect built network references when local runtimes are claimed and MUST NOT accept a graph artifact merely because it is syntactically valid JSON. When the selected profile requires `DKBWS-GRAPH-001`, complete verification fails closed if either 2D or 3D route is missing and exercises both views at desktop and mobile widths; selectively disabling a route is diagnostic mode, not complete evidence.

Graph-assisted inspection is query-first, not graph-only. If a scoped query has insufficient recall, inspection continues through the graph wiki/report and then scoped canonical sources; the graph is orientation evidence, not proof of completeness.

`DKBWS-RELEASE-001` governs releases of this standard and public releases of an implementation that advertise DenchCo conformance. A local deployment, readiness record, or healthy commit does not by itself constitute an immutable release.

## Schemas and fixtures

- `schema/manifest-v1.json` defines the DenchCo declaration and requires `roles.okf_bundle`.
- `schema/okf-v0.2-frontmatter.json` describes the optional OKF field families while retaining `additionalProperties: true`.
- `schema/conformance-report-v1.json` defines machine-readable diagnostics and requirement results.
- `schema/verification-receipt-v1.json` defines the explicit gate-evidence input to full-profile reporting.
- `schema/standard-stack-report-v1.json` defines bounded release resolution and read-only consumer stack comparison; it is not a full-profile receipt.
- `schema/adoption-audit-report-v1.json` defines portable, confidence-qualified inferred audit records separately from formal claims.
- `schema/okf-export-v1.json` defines the lossless JSON rendition.
- `schema/lifecycle-plan-v1.json` defines diff, upgrade-plan, and init-plan artifacts.
- `schema/standard-proposal-record-v1.json` and `schema/standard-proposal-registry-v1.json` define consumer proposal state and Standard decision/release mapping independently of GitHub issue state.
- Managed-service fixtures cover every governed registry field, exact installed job bytes, component status, canonical preview handoff, and opener failure; response-link fixtures cover Markdown, entity-decoded HTML, plain GFM autolinks, and managed identity/route failures.
- Proposal lifecycle fixtures cover direct-state invariants, terminal transitions, exact issue identity, exact registry-revision bytes, strict release-to-registry ancestry, non-draft immutable public releases, and rejection of any non-exact historical bridge.
- `fixtures/conforming/okf-v0.2` includes provenance, both trust forms, lifecycle, attested computation, and a nested unknown extension.
- `fixtures/nonconforming/okf-v0.2` proves every hard structural failure class.
- `fixtures/nonconforming/okf-guidance` proves the portable-versus-strict distinction.
- `fixtures/nonconforming/okf-date-precision` retains historical date-only metadata; `fixtures/conforming/okf-local-date-extension` preserves day precision without claiming an instant.
- `schema/okf-source-lock-v1.json` and `config/okf-source-lock.json` bind source location, immutable content identity, retrieval, and supersession.
- `fixtures/nonconforming/manifest` proves manifest diagnostics independently of bundle parsing.
- `fixtures/lifecycle/consumer-old` proves a conservative version diff, guarded upgrade plan, deviation preservation, and byte-for-byte non-mutation.
- `fixtures/lifecycle/consumer-rc3` proves that an equal version label at an older immutable revision exposes introduced profile requirements and blocks silent repinning.
- `fixtures/nonconforming/verification-receipt/consumer-summary.json` proves that an ad hoc consumer summary cannot occupy the reserved receipt-v1 path.
