# Changelog

## v0.1.0-rc.22 — 2026-12-27

Immutable rc.22 includes the header and evidence changes from PR #86 and the dependency fix from PR #87. [SRC-130](docs/sources.md#src-130)

- Update the locked `es-toolkit` dependency from 1.50.0 to 1.54.0. Existing Wikis should review the release and its snapshot together. Install the frozen locks, rebuild the browser assets and run the full profile. Confirm that the runtime software bill of materials lists version 1.54.0.

- Check every claim in the evidence table, including indented rows. Link the fictional reading room example to both notices in the reader guide and its Markdown copy.
- Under `DKBWS-DESIGN-002`, allow a short Wiki name below `37.5em` through `mobile_title` in `[project.extra]`. Keep the full name by default and for assistive technology. Preserve the page title on scroll.
- Under `DKBWS-DESIGN-002`, align the title to article text independently of logo width. Use the resting action colour for current menu items and secondary Wiki highlights. Migrate the width styles, theme, colour generator, graph palette and browser tests together. Retain explicit local choices.
- Bind `DKBWS-VERIFY-002` results to the manifest and current evidence bytes. Reject expired waivers and unsupported exemptions. Regenerate receipts after evidence changes. The `DKBWS-DESIGN-002` catalogue lists all eight existing proofs.
- Preserve original OKF bytes, nested concepts and large integers under `DKBWS-OKF-002`. Use the raw field for exact reconstruction. A derived JSON integer outside the safe range now appears as decimal text.
- Update the shared Skill, make first selection work before dependency installation and check changes to both sides of a rename. Review new starter mappings against the chosen profile. Run the independent correction, migration and recovery exercise before qualifying a release.
- Check each evidence assessment against its claim and source rows under `DKBWS-EVID-002`. Review changed rows before updating their digests. Publish Markdown discovery locally and check live targets. Use registered graph sources, keyboard selection and the active page palette.
- For `DKBWS-UPDATE-002`, retain approved form bytes. Verify the decision against a separate later registry revision with `--registry-revision`. Reconcile ambiguous submissions by marker. Recheck historical forms before migration. Keep issue, decision, release and adoption separate.
- Require change-specific PR evidence and sign-off for high-impact changes. Provide a separate defect form. Keep the tested commit and approvals current. Plugin version 0.1.0-rc.6 has a separate build digest. Review the hook before trusting a new build.

## v0.1.0-rc.21 — 2026-12-10

Immutable rc.21 includes the security toolchain update from PR #81 and the renderer update from PR #82. [SRC-126](docs/sources.md#src-126)

### Security tooling and browser runtime

- Update the browser runtime to Mermaid 12.4.1 and KaTeX 0.19.1 under `DKBWS-RUNTIME-001`. Keep Dagre layout, the classic look and content-sized flowchart labels as reference defaults. Adopting Wikis need Safari 17.4 or newer. Carry the adapter, lock, bundle checks and browser tests together. [SRC-125](docs/sources.md#src-125)
- Select YAML 2.9.1 for validation and the design checker, 3d-force-graph 1.80.1 for graph views, and Playwright 1.65.0 for browser verification. Install the matching Chromium and WebKit binaries with the updated test runner. [SRC-124](docs/sources.md#src-124)
- Update the Python audit cache to filelock 4.3.0 under `DKBWS-SEC-001`. Carry the frozen Python lock and installed-version check together. [SRC-122](docs/sources.md#src-122)
- Pin setup-node 7.2.0 and setup-uv 10.4.2 in Verify and the scheduled audit. Carry the workflow and validator pins together. Check the selected uv archive on a cold download and reject an incorrect checksum. [SRC-123](docs/sources.md#src-123)

## v0.1.0-rc.20 — 2026-12-03

Immutable rc.20 releases the tooling and renderer updates in PR #73. [SRC-121](docs/sources.md#src-121)

### Security tooling and renderer

- Install npm 11.21.3 explicitly with Node 24.22.3 and pin setup-node 7.1.0. Run the version check before the frozen project install. [SRC-109](docs/sources.md#src-109)
- Build Mermaid `11.17.2` with DOMPurify `3.5.0` and KaTeX `0.18.2`. Carry the exact package pin, frozen lock and runtime identity checks together. [SRC-110](docs/sources.md#src-110)
- Update the guarded Graphify indexer to `0.9.118` for the Windows credential disclosure fixed upstream in `0.9.115`. Rebuild derived graph data with the new extraction cache format. [SRC-108](docs/sources.md#src-108) The frozen install includes AnyIO for local graph queries. [SRC-119](docs/sources.md#src-119)
- Update the renderer and its UI to Zensical 0.1.3 and UI 0.0.43. The static build verifies the native UI bundle against its SHA-256 digest. Carry the frozen Python lock, renderer check and navigation override together when upgrading. [SRC-111](docs/sources.md#src-111)
- Update dependency-review-action to 5.0.1. Its updated libraries and remaining Undici advisory are recorded in [SRC-112](docs/sources.md#src-112).

## v0.1.0-rc.19 — 2026-12-02

The immutable release includes the borderless header controls and reusable proposal instructions from PR #76. [SRC-118](docs/sources.md#src-118)

### Tonal header controls

- Revise the Standard Production reference treatment under `DKBWS-DESIGN-002`. Keep each Wiki’s brand on the header and derive light, colour-matched action fills. Preserve neutral colours and handle near-white seeds. The contributor guide and pull request template ask authors to describe the reusable behaviour and show it on contrasting palettes. Give each action a borderless surface with visible identifying text or icons and a separate keyboard focus ring.
- Carry the theme, appearance generator and both-engine browser checks together after a containing release. The new `browser-header-surface` proof checks the borderless states, content contrast and focus. The `browser-header-tones` proof checks the rendered control colours across different seeds. A separate focus indicator and the existing text and icon thresholds remain required.

## v0.1.0-rc.18 — 2026-11-25

Immutable `v0.1.0-rc.18` contains the shared header, navigation and governing-question spacing changes. [SRC-115](docs/sources.md#src-115)

### Governing-question spacing

- Extend `DKBWS-HUMAN-002` to require equal positive space inside every border of a governing-question callout. The reference style applies one inset and removes the question paragraph margin. Soil Acoustics and IBMI Trauma Register provide the rendered observations. [SRC-113](docs/sources.md#src-113), [SRC-114](docs/sources.md#src-114)
- When adopting this change, carry the callout style and browser measurement together. Test desktop and wrapped mobile text. No content or ordinary quotation changes are needed.

### Header contrast and current navigation

- Revise `DKBWS-DESIGN-002` for Standard Production. Use the Wiki’s own accent for hover and pointer-down. Give every action the same painted height, resting colour and edges, including Wide when selected. Measure header fills and persistent edges against the adjacent header, preserve keyboard focus, and give the current page and current outline entry the same unrailed, bold, scheme-specific treatment.
- Carry the reference CSS, navigation adapters, generator and browser checks together when adopting a verified immutable release. Existing release pins stay valid.

## v0.1.0-rc.17 — 2026-11-22

- Under `DKBWS-SEC-001`, Verify and the scheduled audit use setup-uv v10.4.0 and require checksums for the selected uv 0.13.8 archive. Carry the action pin, strict setting and download test together when adopting this change. The Python and uv runtime pins stay the same. [SRC-105](docs/sources.md#src-105)

## v0.1.0-rc.16 — 2026-11-17

- Complete the schema-discovery correction under `DKBWS-GRAPH-001`. Publish one file-level entry for each maintained root schema and verify exact identity lookup. Migrate the publisher, lookup command and checks together, then rebuild the graph.
- Add the existing-Wiki update prompt, component review recipe and rc.14 to rc.15 regression test under `DKBWS-UPDATE-001` and `DKBWS-RELEASE-001`. The review preserves local content and checks file preconditions before an authorised implementation. Carry the helper and recipe together when adopting these review tools.
- Owner-approved PR #64 is published at `c1ee078cefaf035bab0ed33ca1683bfdd06b42c3` after exact-merge Verify and immutable asset readback. Documentation adoption is authorised. [SRC-104](docs/sources.md#src-104)

## v0.1.0-rc.15 — 2026-11-17

### Zensical reference renderer

- Select Zensical `0.1.1` and Zensical UI `0.0.42` under `DKBWS-RENDER-001`. Check the native UI bundle and refresh the status-free navigation override. The upstream locale selector handles language alternates without a local bundle rewrite. [SRC-095](docs/sources.md#src-095)
- For an authorised migration, carry the frozen lock, runtime check and navigation override together. Rebuild and run complete profile verification.

### Graphify reference update

- Select exact Graphify `0.9.106` under `DKBWS-GRAPH-001` and `DKBWS-SEC-001`. Preserve the input guard and support graph reconciliation after source deletion. [SRC-096](docs/sources.md#src-096)
- To migrate an authorised target, carry the Python pin, frozen lock, guarded indexing adapter and checks together. Rebuild the graph and run complete verification.

## v0.1.0-rc.14 — 2026-11-16

### DOMPurify patch

- Select exact DOMPurify `3.4.18` for the Mermaid runtime under `DKBWS-SEC-001` and `DKBWS-RUNTIME-001`. Keep Mermaid `11.17.2` and KaTeX `0.18.2`. [SRC-094](docs/sources.md#src-094)
- To migrate an authorised target, carry the direct pin, frozen lock, runtime guards and version rejection fixtures together. Rebuild the runtime and run complete verification.

## v0.1.0-rc.13 — 2026-11-16

### reference toolchain update

- Select exact Node.js `24.22.3` with bundled npm `11.19.1`, CPython `3.12.16` and uv `0.13.8` for the Standard reference under `DKBWS-SEC-001`, `DKBWS-VERIFY-001` and `DKBWS-RELEASE-001`. Set the resolver floor to `>=0.13.8`. Retain the exact renderer and browser selections. [SRC-093](docs/sources.md#src-093)
- To migrate an authorised target, carry the exact version files, package engine and installer declarations, and version checks together. Reinstall from both frozen locks and run complete verification, including the security audits and browser checks, before publication.

## v0.1.0-rc.12 — 2026-11-16

- Extend the reader journey review to the route from the entry page in [PR #61](https://github.com/denchco/knowledge-base-wiki-standard/pull/61).

## v0.1.0-rc.11 — 2026-11-15

### shared header

This entry records the original proposal. The later [header contrast and current navigation revision](#header-contrast-and-current-navigation) replaces its fixed hover pair with accent-derived states.

- Propose reusable `DKBWS-DESIGN-002` for Standard Production: `1.6rem` controls, `.4rem` rounding, square icon actions, unframed logos, opaque semantic states, fixed light/dark brown hover and actual SVG centring. Preserve branding, native visibility, keyboard operation, search, saved width and appearance choices.
- Adapt the exact five-file final consumer tree with sanitised provenance and retained private intake. Update shared appearance/keyboard adapters, the new-Wiki starter and design guidance together. Add both-engine browser and negative fixtures plus explicit complete-proof accounting under `DKBWS-VERIFY-001` and `DKBWS-VERIFY-002`.
- Migration: carry the complete adapter, fixture, browser, CI and receipt closure from an accepted containing immutable release, then run the target's complete contract. This draft establishes no acceptance, release or consumer adoption. Separate private rollout plans retain repository/protection prerequisites and existing pins. See the [promotion record](docs/project/header-controls-review.md) and [migration guide](docs/reference/header-controls-migration.md). [SRC-091](docs/sources.md#src-091), [SRC-092](docs/sources.md#src-092)

## v0.1.0-rc.10 — 2026-11-15

### reader journey

- Add advisory reader-journey guidance illustrating the existing `DKBWS-PROMPT-001` writing/discovery policy: a short answer, progressive explanation, worked application and exact reference. Link it from authoring guidance and the prompt without adding normative requirements, parity rules or a conformance gate.
- Add a subject-neutral guide, manual review record and opt-in migration. Preserve canonical questions, source meaning, uncertainty, target-owned policy files and subject-empty behaviour. Existing structural checks do not prove comprehension or a readability score.
- Record the verified private consumer origin without copying its corpus or implying public source access. Proposed reusable classification, acceptance, release and adoption remain separate. No consumer pin, dependency or released snapshot changes.

All notable standard changes are recorded here. The candidate follows Semantic Versioning; [candidate governance](GOVERNANCE.md) defines compatibility and migration before `1.0.0`.

## v0.1.0-rc.9 — 2026-10-28

- Change the `DKBWS-PROMPT-001` first-build default from default-branch HEAD to the latest published, non-draft, native-immutable release. Order eligible semantic versions with prereleases such as `rc.8` included. Require exact tag-to-SHA resolution and successful trusted `Verify` push/main evidence at that SHA; missing or failed evidence does not fall back to another source.
- Extend `DKBWS-RELEASE-001` to bind each release’s tool pins, dependency locks, configuration contracts and verification implementation as one frozen stack. Improvements require a new verified immutable release. Historical qualification remains date-bound; current audit failures are not waived.
- Extend `DKBWS-UPDATE-001` with read-only release resolution and existing-Wiki comparison through `standard:stack`. Availability never installs dependencies, changes pins or migrates files. Explicit migration preserves unknown fields and deviations, checks compatibility and runs complete selected-profile verification.
- Verification: add release/tag/trusted-CI and read-only command fixtures, a versioned report schema, and initializer/source parity checks. Carry the command, core, schema, tests and package hook through the starter adaptation boundary.
- Migration: adopt the revised prompt and initializer only through a new released stack. Existing pins, dependency locks, immutable releases and consumer content remain unchanged. Explicit historical/development `--standard-revision` plans remain available with unverified release-selection status. Add a plain-language first-wiki guide to the Standard release source; the companion Wiki receives it only through separately authorised release adoption.
- Repair tooling dependencies under `DKBWS-SEC-001`: select fast-uri `3.1.9`, filelock `4.2.1` and msgpack `1.2.3`. Retain Ajv `8.20.0`, pip-audit `2.10.1`, CacheControl `0.14.4`, Graphify `0.9.70`, Zensical `0.0.59` and the browser runtime pins.
- Replace the opaque `@google/design.md` bundle with the local `@denchco/design-md-validator` `0.4.0-denchco.1` source adaptation under `DKBWS-DESIGN-001`. Preserve the upstream parser, model, eleven rules and Apache-2.0 notices. Apply two documented Zod 4 compatibility changes and bind all 95 compiled Zod `4.6.6` inputs to the integrity-verified npm archive.
- Verification under `DKBWS-VERIFY-001`: 12 design, six URI/Ajv and five Python tests pass, including old/stale implementation controls and bounded malformed input. All nine upstream design fixtures retain their findings, model and Tailwind output. Fresh Standard Node and Python audits report zero findings on 27 October. Complete Standard maintainer verification, protected PR #50, exact-merge Verify `40606700715`, immutable publication and five-asset readback pass. [SRC-088](docs/sources.md#src-088) [SRC-082](docs/sources.md#src-082), [SRC-083](docs/sources.md#src-083), [SRC-084](docs/sources.md#src-084), [SRC-085](docs/sources.md#src-085), [SRC-086](docs/sources.md#src-086)
- Correct the upstream metadata packaging after Dependency Review flags its historical Zod range. Preserve the original manifest bytes as `package.json.upstream`, retain their original path and hashes, and reject active nested manifests. The new negative fixture also changes provenance to match the forbidden path. The compiled module, all 288 compiler inputs and active dependency locks remain unchanged; no audit rule is waived. [SRC-087](docs/sources.md#src-087)
- Tooling migration: carry both frozen locks, the complete local design-source/provenance/hash closure, wrapper, tests and commands; replace the old nested `package.json` with its archive, reinstall, regenerate derived outputs and run complete target verification. Filelock 4's changed `SoftReadWriteLock` protocol is outside the qualified cache path. A dependency-label or Zod override change alone is insufficient. Immutable rc.9 binds `8800e139d73fd58ee1bd756d3e5497f62ed678e4`. Documentation adopted it through protected PR #45 at `25d72256aa29abd6039095e1fbca3c2363d234e8`; exact-merge Verify, Pages and public checks pass. Other Wikis retain their pins. [SRC-089](docs/sources.md#src-089)

## v0.1.0-rc.8 — 2026-10-23

- Pin DOMPurify `3.4.17` for the Standard Production Mermaid runtime under `DKBWS-SEC-001` and `DKBWS-RUNTIME-001`. Retain Mermaid `11.17.2`, KaTeX `0.18.2` and the other qualified renderer/toolchain versions.
- Update embedded implementation guards and negative source, bundle and lock fixtures under `DKBWS-VERIFY-001`. Qualify the advisory fixes with inert differential Chromium probes, ordinary SVG controls, frozen installation, both dependency audits and the complete maintainer contract. The probes do not establish Wiki exploitability.
- Migration: carry the direct pin, frozen lock, runtime builder, entry guard and tests together; run `npm ci`, regenerate runtime/graph assets and run complete selected-profile verification. Register fresh evidence and preserve dated release records. Publish this qualified patch through protected PR #42 and immutable `v0.1.0-rc.8` at `e4814a0715481edbba56189e34e93a3d76d88421` after exact-revision Verify. Earlier releases, Documentation and other consumer pins remain unchanged. [SRC-077](docs/sources.md#src-077)

## v0.1.0-rc.7 — 2026-10-21

- Pin KaTeX `0.18.2` as an explicit compatibility exception for retained Mermaid `11.17.2` under `DKBWS-SEC-001` and `DKBWS-RUNTIME-001`. A scoped override replaces the affected transitive `^0.16.47` dependency without selecting Mermaid 12's layout and browser changes. Keep DOMPurify `3.4.16` and the existing renderer/toolchain pins.
- Attest the shipped math implementation through one resolved core input, exact runtime identity, input hashes and CycloneDX evidence. Add old/missing dependency and override fixtures, isolated inherited-trust/settings/macro regressions, public output compatibility fixtures and real desktop/mobile MathML checks under `DKBWS-VERIFY-001`.
- Migration: carry the exact direct pin, scoped override, frozen lock, runtime builder, entry point and tests together; reinstall with `npm ci`, regenerate runtime/graph assets and run complete selected-profile verification. Preserve Wide defaults, numeric citations, status-free menus, canonical diagrams, saved preferences and navigation accessibility. Historical releases and independently governed consumer pins remain unchanged.
- Reconcile the Standard wiki's appearance design note with the accepted contribution and its rc.6 inclusion. Protected publication, immutable release and Documentation adoption remain separate recorded steps.

## v0.1.0-rc.6 — 2026-10-21

- Package `v0.1.0-rc.6` under `DKBWS-RELEASE-001`. Make the pre-`1.0.0` candidate compatibility boundary explicit: incompatible candidate changes require affected IDs, verification and migration notes; immutable releases and separately authorised adoption remain mandatory. The post-`1.0.0` major-release rule is unchanged.
- Replace the affected `graphifyy==0.9.55` pin with upstream's first patched release, `0.9.70`, under `DKBWS-SEC-001` and `DKBWS-GRAPH-001`. Bound reference indexing so unsupported preprocessed Fortran input fails before extraction. Qualification covers the exact lock, the input boundary, the complete graph/browser contract and both security audits; it does not qualify arbitrary external corpora or later Graphify releases. Migration requires the complete guarded indexing command and fixtures with the new frozen lock.
- Qualify exact uv `0.13.4` and locked `certifi==2026.10.19` for the newly reported certificate-security incident (`DKBWS-SEC-001`, `DKBWS-VERIFY-001`). Update local/CI probes and the resolver bootstrap floor together; retain earlier runtime qualification as history. Reinstall the qualified toolchain and frozen lock before verification.
- Complete the Documentation snapshot allowlist with the active handoff, Jujutsu-phase and graph-input verification scripts. Snapshot synchronization remains separate from adapting Documentation's own renderer and publishing its site.

- Complete governed intake and acceptance of numeric citations (#32, preferred), configurable appearance (#33, reusable) and content-first handoffs (#34, reusable). Preserve exact approved payloads, immutable origins and separate JJ lifecycle phases. The protected acceptance ledger records decision `b0b5e8021a5a93feb767e486699ec7c524955da6`; implementation publication, immutable release and consumer adoption remain separate.

- Enforce complete proof accounting under `DKBWS-VERIFY-002`: compound requirements require every applicable obligation, with missing evidence reported as `not-checked`. Add negative receipt fixtures that remove source, renderer, build or browser proof. Preserve explicit distribution and conditional-applicability boundaries.
- Make Wide the unconfigured fresh-desktop default under `DKBWS-DESIGN-001`, including starter and bootstrap guidance. Preserve explicit configured Standard, saved reader choices and mobile containment. Test missing, invalid and unavailable storage, reload, navigation and viewport changes.
- Require stable numeric superscript citations under `DKBWS-LINK-002` and the Human profile's `source_citation_style` capability. Port the existing citation adapter and explanatory-footnote repairs; preserve source IDs, leading zeroes, exact row targets, metadata and accessible names. Check every generated reader page and reject the old bracket presentation by default. The consumer proposal is accepted as preferred in issue #32; release inclusion and adoption remain pending.
- Reconcile current project priorities, profile deployment/release wording and known integration states. Prepare the [release and migration package](docs/project/release-readiness.md) and [reader-defaults migration](docs/reference/reader-defaults-migration.md). Older receipts need explicit new proof accounting; existing consumer pins, historical releases and the released Documentation snapshot remain unchanged.

- Retire `DKBWS-HUMAN-003` from the active specification, inherited profiles, adapters, starter mappings, conformance reports and fixtures. Preserve the identifier without reuse and retain historical releases and source records. COPPER TIGER's verified implementation is `e6ccef8ed7be1230a3cd0f9fc233fb97a4960831`; this Standard retirement is separately requested and verified.
- Make Human Wiki navigation status-free by default under `DKBWS-HUMAN-001`. Remove Pen Circle assets, draft tooltip mappings, marker tokens, styling and geometry tests. The Zensical template override suppresses status markup, including fallback information icons, while retaining lifecycle metadata, page titles, section controls and keyboard navigation. Verify retirement accounting, pinned-template preservation and real-renderer lifecycle cases at desktop/mobile widths.
- Migration: follow the [status-free navigation guide](docs/reference/navigation-status-migration.md), carry the complete override and starter closure, remove obsolete active mappings and regenerate derived outputs. Consumer pins, prior reports and immutable releases remain unchanged until separately authorised adoption.

- Candidate extension to `DKBWS-PROMPT-001`: every development cycle assesses the continuing Wiki subject and reports up to three prioritised, content-first next steps using `Proposed update:`, `Why it matters:` and `Done when:`. Required failed or unrun verification takes priority. Preserve completion-first work, the cycle guard, grounded selection and separate execution authority; state explicitly when no grounded update qualifies.
- Add shared root/starter/skill/prompt instructions, captured-draft format checks and positive, negative and no-update fixtures. The checker does not establish evidence grounding or intercept uncaptured responses. Migration replaces the conditional-only handoff after separately authorised adoption; existing pins, immutable releases and consumer content remain unchanged. The originating contribution is accepted as reusable in issue #34; release inclusion and adoption remain pending.

- Align the Standard Wiki's local presentation with the public Documentation Wiki under `DKBWS-DESIGN-001`: DenchCo blue `#004d80`, white light-page background, the existing wordmark and matching graph colours. Retain native appearance selection and saved reader choices. This earlier styling change retained Standard width; the later reader-default change above supersedes that initial width. Verify the logo, title alignment, both appearances and graph views with the source and browser contracts. This is a Standard-owned presentation change; consumer starter defaults, the Documentation release pin and the Thirlwall contribution origin do not change.

- Accept the reusable opt-in configurable appearance adapter under existing `DKBWS-DESIGN-001`, `DKBWS-RENDER-001` and `DKBWS-VERIFY-001`: one versioned input, deterministic OKLCH colour roles, final-sRGB contrast checks, visible exact brand surfaces, native defaults with stable palette indexes, persisted reader preferences, graph integration and real-renderer browser fixtures. Projects without configuration retain their current appearance. Migration is opt-in and requires the complete generator/runtime/test closure; governed issue #33 records acceptance, while immutable release inclusion and consumer adoption remain pending.

- Extend `DKBWS-PROMPT-001` with the ASD-STE100-inspired 80% authoring default for future new Wiki setups and original English prose. Register Issue 9 research, define protected content and review limits, propagate a mapped `AUTHORING.md` through pinned templates and shared agent instructions, and add initializer/retention fixtures. Migration is prospective and reviewable; no bulk prose rewrite, consumer pin change, new dependency or automated linguistic-compliance claim.

- Restore codepoint ordering of the snapshot allowlist after the appearance assets were added, and validate the checked-in contract in the regression suite. The released Documentation snapshot and its pin remain unchanged.
- Repair Python dependency-update compatibility under `DKBWS-SEC-001`, `DKBWS-VERIFY-001` and `DKBWS-RELEASE-001`: accept uv `>=0.12.10` for resolver bootstrap while retaining exact `0.12.10` qualification before verification, direct build/serve/graph, Python-audit entry points. Add fail-closed binary/version fixtures, command-order regression tests, preflight receipt evidence and an explicit scheduled-audit gate. Migration: carry the bootstrap floor and every exact gate together; a bot-generated lock must still pass frozen installation and complete verification with the qualified toolchain. No hosted workflow or immutable release is changed by local qualification.
- Reconcile project status and roadmap with released `v0.1.0-rc.5` and the scoped October maintenance. Record protected PR #13, exact post-merge Verify success and successful fresh hosted uv resolution on 3 October 2026; close `STD-VAL-008` while retaining independent qualification of generated upgrade proposals and unchanged immutable release/consumer pins.

- Refresh the reference security locks to DOMPurify `3.4.16`, fast-uri `3.1.8` and urllib3 `2.8.0` under `DKBWS-SEC-001`, `DKBWS-RUNTIME-001` and `DKBWS-RELEASE-001`. Rebuild and inspect the Mermaid sanitizer, reject the previous sanitizer in runtime fixtures, and retain the exact qualified toolchain. Migration: reinstall frozen locks, regenerate runtime/graph assets and run complete maintainer verification; consumer release pins remain independently governed.

- Add native Zensical light/dark appearance selection immediately before Wide under the existing `DKBWS-DESIGN-001` reference-adapter contract. The Standard retains its light default and teal identity; consumers choose and document their own initial palette.
- Keep renderer, search, width controls, Mermaid and both graph views readable across named palette families. The graph bridge inherits only same-origin native state and updates graph colours without recreating its view.
- Reflect the restored native scheme into its radio selection so keyboard entry and the visible focus ring work immediately after loading a page. Browser checks now cover the untouched initial state and both saved appearances after reload and navigation on desktop and mobile.
- Record governed issue #7 and explicit maintainer acceptance of the reusable appearance contribution in the Standard registry, preserving verified consumer provenance and the separate release/adoption boundary.
- Verify native keyboard interaction, control placement, saved preference, navigation/reload, both appearances, contrast and desktop/mobile containment. Migration requires both native palettes, scheme-scoped token aliases, graph assets and matching browser checks; no consumer pin, deployment or canonical knowledge changes automatically.

## v0.1.0-rc.5 — 2026-09-08

- Repair the audited dependency graph with fast-uri 3.1.7 while retaining Ajv 8.20.0; build Mermaid 11.17.2 core against exact DOMPurify 3.4.15 and verify browser bundle inputs, embedded version, output hashes and CycloneDX evidence (`DKBWS-SEC-001`, `DKBWS-RUNTIME-001`).
- Align OKF timestamp guidance/schema with the immutable canonical specification: explicit-offset datetimes, real calendar validation, instant ordering, precision-preserving legacy handling and lossless extensions. Record canonical URL, commit, digest, retrieval date and supersession (`DKBWS-OKF-001`, `STD-VAL-001`). The two retrieved specification copies are identical; no unsupported date of wording change is inferred.
- Pin the reference environment to Node 24.20.0/npm 11.19.0, Python 3.12.14, uv 0.12.10 and Ubuntu 24.04; select Zensical 0.0.59, Graphify 0.9.55, Playwright 1.63.0, vis-network 10.1.2 and Jujutsu 0.45.1. Pin upgraded Actions, add weekly security audits and PR-only Dependabot, and apply Dependency Review to Standard PRs (`DKBWS-RELEASE-001`, `DKBWS-PROV-001`).
- Add an optional distributable Wiki Standard plugin and trusted Stop continuation guardrail; it checks captured responses with one retry and does not claim absolute interception or automatic local trust (`DKBWS-PROMPT-001`, `DKBWS-PROMPT-002`, `STD-VAL-007`). Publish llms.txt v2 discovery and Markdown alternates under each Wiki's own path (`DKBWS-LLM-001`).
- Compare Documentation against its declared release by default; expose development comparison and exact-commit application explicitly, retain conflict refusal, and isolate temporary Git checkout state (`DKBWS-RELEASE-001`). Preserve rc.4 and adopt only the exact new immutable release commit.
- Accept both governed v1 shared service-registry envelopes, preserving unrelated services and rejecting conflicting declarations (`DKBWS-RUNTIME-002`).

Migration: reinstall the exact toolchain and frozen locks; rebuild and inspect runtime assets; run complete selected-profile verification. Preserve date-only historical evidence in local extension fields when its actual time/offset is unknown. Opt in to the Codex adapter only after host review/trust. Consumers keep independent pins until they explicitly adopt the release.

## Unreleased

- Recorded the accepted historical UK Digital Health `DKBWS-LINK-002` bridge as included in exact immutable `v0.1.0-rc.4` revision `4aae4d4efbcea526f28ec8bcbfaf203dae34bc25` through a strictly later registry ledger. No issue, release authority, consumer pin, or adoption state is fabricated or combined.

## 0.1.0-rc.4 — 2026-08-09

- Hardened `DKBWS-RUNTIME-002` so managed status exact-matches all twelve governed registration fields, byte-compares the installed LaunchAgent with the generated job contract, requires the exact job loaded, and uses `service:preview` for a fail-closed exact canonical-URL handoff. Live `service:status` is now maintainer-only verification evidence; distribution/CI records the persistent service requirement and capability as not checked.
- Hardened `DKBWS-PROMPT-002` to detect entity-decoded HTML `a`/`area` links and plain GFM-autolinked URLs in addition to Markdown destinations, and added `--managed-live` checks for exact service identity, canonical URL equality, and HTTP 200 from every displayed Wiki route. The `STD-VAL-007` host pre-send limitation remains explicit.
- Hardened `DKBWS-UPDATE-002` with direct-state and terminal-transition invariants, exact issue identity, registry bytes read at the full `registryRevision`, strict release-to-registry ancestry, exact public tag plus `draft: false`/`immutable: true` verification, and stable state/revision/ancestry/release/historical-bridge diagnostics. `pre-registry-local-history` is restricted to the one immutable UK Digital Health `DKBWS-LINK-002` bridge already encoded by workflow v1.
- Migration: persistent consumers refresh all twelve registration values, reinstall the exact current job, and use the status-gated preview command; agent consumers update the response checker and add `--managed-live` for local managed handoffs; proposal consumers validate directly loaded states and may record a release only from the exact registry/ancestry/public-release evidence. New work never copies the historical bridge mode.
- Hardened the public repository with an active no-bypass `main` ruleset requiring pull requests, resolved review threads, merge commits, and the exact GitHub Actions `verify` check while blocking deletion and force pushes. Actions now requires full-SHA references and allows only GitHub-owned actions plus `astral-sh/setup-uv`; secret scanning, push protection, non-provider patterns, validity checks, Dependabot security updates, private reporting, and immutable releases are enabled.
- Shortened only the visible authority-diagram node labels and bounded the shared Human, Agent, and Graph fan-out to an exact 40px node spacing so both canonical diagrams stay within their unchanged 60px contained-overflow ceiling under macOS and Linux Chromium. The protected Linux check proved the renderer's 50px default still produced 71px overflow after the first label reduction. Full labels for the three product surfaces, accessible descriptions, explanatory prose, node/edge topology, text size, node styling, centring, and the cross-platform limit remain unchanged; diagnostics report the measured overflow.
- Selected an exact Node `24.19.0` local/CI runtime instead of the unsafe `>=24` minimum, added `.node-version` plus npm engine-strict enforcement, and made static verification reject the wrong active runtime.
- Reference-qualified Mermaid `11.16.1` with DOMPurify `3.4.13`, Zensical `0.0.53`, and Graphify `0.9.37` under exact Node `24.19.0`; retained vis-network `10.1.0`; raised `npm audit` enforcement from high to moderate; and removed the resolved `STD-VAL-003` compatibility hold after lock, audit, graph, strict-build, and desktop/mobile browser evidence passed.
- Updated the exact Standard Production maintainer dependency from Jujutsu `0.39.0` to reference-qualified `0.44.0` after upstream breaking-change review, disposable colocated command smoke tests, read-only maintainer provenance, and complete verification. Removed the resolved `STD-VAL-004` hold; another pre-1.0 JJ version still requires an explicit qualification pass rather than an inferred version range.
- Added `DKBWS-PROMPT-002`: whenever a development response presents Wiki navigation, it uses a live absolute HTTP(S) URL rooted at the configured canonical Human Wiki origin. The manifest declares `development_response_links: live-wiki`, managed Codex/Claude instructions carry the rule, and the response-link checker plus fixtures reject file, editor, clickable local-filesystem, and repository-relative substitutes.
- Migration: replace clickable file or editor links used as Wiki navigation with verified canonical live routes, after proving the exact service identity and displayed route. A plain repository path remains permitted only to identify a non-Wiki implementation artifact; if a Wiki route is unavailable, disclose that state instead of falling back to a file link.
- Captured response drafts can be checked with `npm run response:links:check -- --base-url <canonical-url>` and violations are nonconforming. Absolute interception of a response that was never supplied to the repository checker requires a host-provided pre-send hook; the Standard records that enforcement boundary rather than claiming repository code can intercept uncaptured model output.
- Added `DKBWS-UPDATE-002`: consumer improvements now move through a tracked, versioned proposal record with a full Git implementation revision, optional secondary JJ change ID, deterministic form-bound payload digest, explicit approval, read-only issue reconciliation, independently recorded upstream decision, immutable release inclusion, and separately authorised consumer adoption.
- Added strict proposal and registry schemas, a versioned `standard-change` issue form, stable hidden markers, duplicate and safety checks, conforming/nonconforming fixtures, starter adaptation, and the `standard:proposal` `new`, `check`, `prepare`, `show`, `open`, `record`, and `sync --check` lifecycle. No command submits an issue, treats issue closure as acceptance, publishes a release, or changes a consumer pin.
- Recorded the Health IT Governance reader-navigation precedent as accepted `DKBWS-LINK-002` and pending immutable release without inventing an issue, release, or adoption. Migration: consumers move an ignored Markdown draft into a tracked record without inventing approval, issue, decision, release, or adoption facts; preserve the originating full Git revision; keep generated payloads disposable; bind approval only when later authorised; and retain the existing Standard pin until a release and adoption are separately authorised.
- Added conditional `DKBWS-HUMAN-004`: a seeded Human Wiki declares one canonical governing-question source and a bounded reader-source set, and every exact reader-facing repetition must use the governed `DKBWS-HUMAN-002` callout. Paraphrases, ordinary quotations, historical/source records outside that set, and subject-empty Wikis remain neutral or not applicable rather than being reclassified by textual similarity.
- Added stable source diagnostics, conforming/nonconforming/subject-empty fixtures, manifest and starter mappings, exhaustive selected-profile conformance accounting, and desktop/mobile browser proof across every discovered repetition route. Consumer-specific regexes, route names, question text, corpus counts, and renderer code are not normative implementation identities.
- Migration: seeded Human Wikis identify the canonical question source, bound the reader sources that may repeat it, wrap every exact repetition with the governed callout, and capture all discovered routes in built-output proof. Subject-empty Wikis omit the mapping and record `DKBWS-HUMAN-004` as not applicable; profile reports still materialize the result explicitly.
- Added `DKBWS-RUNTIME-002` for persistent managed previews, classified as a core control after a verified consumer port-collision incident: each service owns a stable ID and canonical loopback endpoint through a serialized, atomically published shared-register reservation; registration refuses registered and unmanaged-listener conflicts; and status requires exact registry, installation, load, HTTP, and static-marker identity agreement.
- Added the versioned `service-identity-v1` schema, project marker, hardened macOS LaunchAgent wrapper, concurrent-lock/stale-owner/atomic-write/live-listener/wrong-site HTTP-200 fixtures, Standard Production `local_service` enforcement, full-profile evidence mapping, starter adaptation, lifecycle planning, and exact registered-URL browser handoff. Ephemeral alternate-port browser verification continues to prove only `DKBWS-RUNTIME-001`.
- Migration: persistent consumers inventory the current registry, adapter, and live listener; move only their own configuration when a collision requires a new port; update every canonical URL reference together; add the project-unique marker and composite status fixtures; then prove the requested preview at the registered URL. Foreground-only consumers record `DKBWS-RUNTIME-002` as not applicable.
- Added conditional `DKBWS-LINK-002` for exact reader evidence navigation: each displayed registered source identity is an independent internal link to its exact source-register row, lists retain every identity, compact ranges link their displayed endpoints, and direct links naming official authorities or publications use registered source URLs.
- Added stable source-row anchors, visible bracket-preserving link styling, an optional idempotent migration helper, stable lint diagnostics, Unicode/fence/Markdown regression fixtures, and desktop/mobile built-output proof of keyboard focus, accessible identity, exact fragment, destination row, and containment.
- Migration: applicable Human Wikis first add stable anchors to the mapped source register, then convert visible identities into individual exact-row links, audit named authority URLs against the register, preserve local grammar and deviations, and add a representative browser journey. Upgrade planning remains read-only and automatic rewriting is optional; subject-empty, agent-only, and citation-free consumers record the rule as not applicable without inventing evidence.
- Strengthened `DKBWS-PROV-001` so every file-changing Standard Production development turn ends with its persistent changes in a JJ commit after verification and Git/Jujutsu inspection. Failed or unrun checks are disclosed in the commit and response rather than used to leave work uncommitted; no subjective “substantive work” threshold or no-change empty commit remains.
- Migration: Standard Production maintainers update shared agent instructions, maintenance guidance, and the end-of-turn helper, then apply the rule prospectively from the upgraded revision. Existing JJ history is not rewritten; Portable Core and explicit Git-only distribution/CI checkouts are unchanged.
- Added conditional `DKBWS-HUMAN-003` for dedicated, readable, trailing-column-aligned draft markers in primary navigation. The Zensical reference adapter uses SVG Repo's CC0 Pen Circle asset and verifies its tooltip, mask, and chevron-centre geometry in built output.
- Extended `DKBWS-HUMAN-003` browser proof to require vertical row centring for the draft marker and stock chevron plus absence of page overflow.
- Superseded the initial ignored-draft-only consumer proposal route with the tracked `DKBWS-UPDATE-002` record while retaining its user-authored issue form, origin preservation, scrubbed public payload, read-only duplicate search, explicit remote-submission authority, and prohibition on implicit PR, release, publication, migration, pin, or conformance authority.
- Migration: Human Wikis that expose generic draft information markers in primary navigation add a dedicated open-licensed draft-edit asset, readable status mapping, licence record, alignment rule, row-centre/overflow browser evidence, and a non-draft negative control. Wikis without navigation status markers record `DKBWS-HUMAN-003` as not applicable; equivalent renderer-native markers remain valid.
- Made `DKBWS-UPDATE-001` revision-aware: lifecycle tools load candidate and consumer inputs from exact commits, compare source and ancestry independently of version labels, expose introduced profile requirements, and block missing, unresolved, newer, diverged, or inconsistent pins.
- Fixed `DKBWS-PROV-001` and documentation-sync root discovery to remove only terminal record delimiters, preserving filesystem-significant trailing spaces; added positive final-component and negative nested-root fixtures.
- Reserved verification receipt/report paths for their declared schemas and added a negative consumer-summary fixture. Consumer starter adaptation now excludes Standard-maintainer `sync:documentation:*` and `verify:workspace` unless independently declared; CI fetches full history for revision fixtures.
- Completed the independent-consumer starter closure with consumer-owned licensing, stronger four-subcontrol security/source templates, correct `graph-shell` 2D/3D templates, fail-closed graph routes, independent representative browser routes, and mobile table overflow evidence.
- Migration: consumers reconcile `standard.revision` with its declared version before repinning; rename ad hoc `output/verification/receipt.json` summaries, emit receipt-v1 plus the paired conformance report, remove copied maintainer-only sync commands, choose a consumer licence explicitly, and regenerate graph pages from the governed hooks.
- Returned the reference entry and architecture diagrams to plain Mermaid source with renderer-default node treatment, removing diagram-level initialization and semantic class opt-ins while retaining accessible descriptions, native `basis` connectors, short top-to-bottom topology, and rendered collision checks under `DKBWS-DESIGN-001`.
- Migration: existing consumers and adapted semantic-role diagrams remain compatible. New or edited entry/architecture diagrams should start without diagram-level styling directives, keep authority meaning in labels, order, accessible descriptions, and prose, and introduce an optional `kb-*` role only for a recorded material distinction that remains understandable without colour.
- Restored the released three-product structure while retaining plain Mermaid defaults: Human, Agent, and Graph now appear as separate sibling nodes derived directly from canonical knowledge in both reference diagrams, and all three homepage paths converge on verification. Fitting diagram surfaces are centred in the content rail; at the 390px reference viewport, the native three-column rank uses a bounded, centred pane overflow without page overflow. Browser proof now samples the continuously rendered 2D and WebGL Graphify canvases directly instead of waiting for an animated element screenshot.
- Migration: no released topology migration is required from `v0.1.0-rc.3`, which already used three product nodes. Any interim adaptation that collapsed them splits the combined node and updates its accessible description and prose; profiles that do not present all three surfaces are unchanged.
- Reworked the repository README around a first-time user's URL-only AI-agent journey, with explicit adaptive questions, automatic defaults, expected outputs, trust badges, and the governed DENCH | CO wordmark.
- Replaced the field-based instantiation prompt with a repository-URL-only bootstrap. The agent now starts with research-seed-versus-subject-empty discovery, inspects supplied material before follow-up, asks questions sequentially, and confirms an evidenced or default accent hex.
- Added automatic Standard Production, independent local target, conflict-free loopback URL, local runtime, and no-deployment defaults. External publication and deployment remain separately authorised.
- Migration: callers now provide only the normative GitHub repository URL. Subject-empty starts use an awaiting-seed state instead of inventing a governing question; existing consumers and immutable pins remain unchanged.
- Simplified the canonical bootstrap prompt so users point only at the standard GitHub repository; the implementation agent now resolves the current default-branch HEAD automatically and pins its exact commit SHA before acting.
- Migration: remove the user-supplied standard revision from bootstrap prompts. Existing consumer manifests retain their current immutable pins.

## 0.1.0-rc.3 — 2026-08-04

- Added `DKBWS-HUMAN-002`: every displayed governing-question callout is machine-identifiable and renders both its inline-start rail and question text in the active accent colour, while ordinary quotations remain neutral.
- Activated the reference implementation on the Standard homepage and subject-empty starter, and added static plus desktop/mobile rendered checks with positive and negative controls.
- Migration: existing Human Wikis with a governing-question callout add the semantic marker, bind both colours to the active accent family, and record browser evidence. Human Wikis without the callout mark the conditional rule not applicable.
- Added a reusable, accent-family Mermaid grammar for source, evidence, snapshot, normative, canonical, product, derived, consumer, and verification roles, including closed-shadow rendering and executable style checks.
- Corrected the reference system flow so evidence governance precedes canonical synthesis; derived Human, LLM, and Graphify surfaces now visibly fan out from one canonical corpus instead of appearing to create authority.
- Migration: adapted Mermaid diagrams retain their complete topology and accessible description, assign semantic role classes, distinguish derived surfaces from authority, and prove fit at desktop, tablet, and mobile widths.
- Added deterministic publication-scope markers so project-specific adoption recommendations remain available in the repository and local Wiki while public Pages, search, and Graphify derivatives omit them.
- Added malformed-marker, local-retention, public-omission, and raw-report exclusion checks for the publication boundary.

## 0.1.0-rc.2 — 2026-08-04

- Added a shared Codex/Claude instruction surface: canonical `AGENTS.md`, Claude's `@AGENTS.md` import, and byte-identical Standard-maintainer skills in both discovery locations.
- Tightened `DKBWS-PROMPT-001` from an unconditional exactly-three handoff quota to a completion-first maximum of three eligible recommendations, with goal linkage, one-pass completion conditions, cycle guards, and structured parked-work reopen fields.
- Added subject-empty `CLAUDE.md` and project-status templates, plus starter and static-validation coverage for portable instruction loading.
- Reconciled stale publication roadmap and validation items after immutable `v0.1.0-rc.1` and recorded the remaining second-consumer, evidence-led compatibility, and conditional MCP gates.
- Published the instruction and handoff changes as a separately verified immutable prerelease; the declared implementation version remains `0.1.0-candidate`.

## 0.1.0-candidate — 2026-08-03

- Established the OKF v0.2-compatible canonical specification.
- Defined coordinated Human and LLM Wiki products.
- Selected pinned Zensical and the DenchCo visual profile as the first-class reference renderer.
- Added evidence, Graphify, conformance, prompt, dependency, Git/Jujutsu, runtime, release, security, source-policy, and future MCP contracts.
- Added stable `DKBWS-PROV-001` and a read-only checker for Git/Jujutsu versions, root colocation, and readable current phase, with an explicit non-equivalent Git-only distribution/CI mode.
- Added executable OKF v0.2 validation, strict guidance diagnostics, lossless export, lifecycle planning, and positive/negative fixtures.
- Added the governed Zensical runtime, local Mermaid/graph dependencies, versioned Graphify 2D/3D publication, visual checks, and built-output browser verification.
- Bound each Graphify publication and summary to the repository build-baseline commit and reject stale or mismatched provenance markers.
- Added the operational LLM Wiki and root-site `llms.txt` discovery surface over the same canonical knowledge.
- Completed five read-only cross-project dogfood audits and reconciled formal-vs-inferred reporting, status, security, verification, renderer, graph-schema, Jujutsu, and release semantics.
- Selected one repository-wide MIT License for original code and accompanying documentation, copyright Andrew Dench, while preserving third-party terms.
- Separated the normative standard repository from the public documentation site and independent consumer repositories; added a subject-empty, allowlisted starter contract with pinned revisions and consumer-owned URL/deployment inputs.
- Established the public-standard and private-documentation/public-Pages repository boundary, public schema endpoint, GitHub private vulnerability reporting route, and CI-gated immutable `v0.1.0-rc.1` prerelease process.
- Classified project-specific dogfood adoption recommendations as canonical repository/local audit material and reserved deterministic public-documentation omission as a release-gated follow-on without changing their evidence or authority.
- Added deterministic standard-to-documentation synchronization with an explicit allowlist, per-file hashes and modes, isolated writes, drift checks, and conflict refusal.
- Made Graphify's inline 2D/3D JSON serialization script-safe against hostile Markdown labels and added a dedicated security fixture.
- Aligned distribution-mode verification with selected profile capabilities so declared optional capabilities remain visible without becoming false CI gaps; maintainer-only Jujutsu provenance remains explicitly not checked.
