---
type: Conformance Record
title: Shared header promotion review
description: Candidate classification, exact origin, verification scope and separate rollout stages.
status: draft
---

# Shared header promotion review

This candidate adapts COPPER TIGER's verified header treatment into the shared reference adapter. It is proposed as **reusable**, with new stable requirement `DKBWS-DESIGN-002` for Standard Production. The owner requested a draft implementation PR. This record does not establish an acceptance decision, a containing immutable release or any consumer adoption. [SRC-091](../sources.md#src-091)

The original review below records the fixed hover pair used at that stage. For the proposed accent-derived replacement, use the [current reference contract](../spec/requirements.md#shared-header-controls) and [worked migration](../reference/header-controls-migration.md#reproducing-a-configured-accent).

The tonal control proposal follows rc.18. It responds to feedback that the strong control fills dominate a coloured header. Earlier Wikis paired green headers with pale sage controls and red headers with pale pink controls. [SRC-116](../sources.md#src-116) The reusable behaviour is to derive a light tint from each Wiki’s own colour. Keep the existing size and alignment. The final revision uses borderless controls and a separate keyboard focus indicator. Visible text and icons identify the actions. The [migration guide](../reference/header-controls-migration.md) describes the separate measurements.

## Origin and rights

The implementation origin is the full Git tree at `bf0197cf5056962a308b255c3b1b5382c56d8fa8`, tree `738658d405ab4180cc592cb7d836fcf9b005ceb2`, Jujutsu change `wzutmzytmprmwptummyvqlmvwrlkpxrt`. The originating Standard pin is `d339a0e30de41c4a3260f22c00c96898299a1834`. All five requested files were read from that final tree. The correction diff alone was not used.

The owner authorised this narrow adaptation of generic header rules and tests. That permission does not establish a blanket licence for private consumer content. The shared implementation retains applicable third-party terms. Private source paths, raw source files, working notes and consumer evidence remain outside the public change. The role-labelled hashes below identify the inspected inputs without publishing those inputs.

| Input role | Git blob | SHA-256 of complete final file |
|---|---|---|
| Theme adapter | `e71d4587fbda5404c7b664aaa8cc747e7a95ff2a` | `c3e8ec643234f5537047440d57ae0abfee93d76fbcd430eac28ea6fef43e4bd2` |
| Width adapter | `fe19387aa055e26bb6a066469165bf78dc946b89` | `0743ced465a463861f2385f36769e68e81a4dc7f68988c8ee19842e0eeb4b7bb` |
| Design contract | `5ae483c8ba80dc578fe5cdcc2565453acacebf2b` | `a68fcf597d81f1943693ca70ca33b182a615cea085442d2dccb931fc65f8c893` |
| Static visual contract | `f0f540c3d118bd297c76bbf80540341f45820bfe` | `ceca34cd600907221db109c6ee9f2254425f7330f40734bfe52565562a4e5d88` |
| Runtime browser contract | `bad9b4adccb50272c8048f6db61a8c3f7193e713` | `babd0ee8a2788dd6d3bd45a4b66b36e39f8ce45c46d43c8d5052f04b1c7bf3b3` |

The tracked private proposal is `DKBWS-PROP-consistent-header-controls-50172e87ac82c2ff650e348c285fb032`. Its origin, pin, proposed classification and sanitised payload are retained under the governed intake lifecycle. Payload approval and governed issue submission are pending. A draft implementation PR is not a substitute for that issue or a Standard acceptance record. The hidden issue marker is reserved for the approved issue payload.

The origin's complete 31 October receipt is historical evidence for that consumer. Its SHA-256 is `1303231814171234264f3306af2800bd060daabcbcc5bba991399c11d07dd146`; the matching full conformance report is `e002af6ce3761d5b58a90fcd3f34f2e72797e57cdc7a8010d8925a3a11fc7eab`. All 37 recorded tracked inputs match the requested commit. The five-input hash closure above also covers source files that were not individually listed in that receipt. The origin's four focused engine/appearance checks do not prove the broader shared matrix.

[Earlier sizing PR #44](https://github.com/denchco/knowledge-base-wiki-standard/pull/44) has a different consumer origin and proposal. It covers a narrower geometry change. This broader draft preserves that contribution's identity and does not close, overwrite or claim its acceptance. [SRC-092](../sources.md#src-092)

## Shared implementation and proof

| Obligation | Implementation and verification |
|---|---|
| `DKBWS-DESIGN-002` | Shared geometry, opaque semantic state colours, exact brown hover, actual SVG centring, native visibility, keyboard and preference behaviour; dedicated source, negative-fixture and both-engine proof obligations |
| `DKBWS-DESIGN-001`, `DKBWS-RENDER-001` | Updated design contract and appearance generator preserve each Wiki's brand, native renderer and existing width/palette defaults |
| `DKBWS-VERIFY-001`, `DKBWS-VERIFY-002` | The complete contract requires the new browser gate; missing engine, interaction or reflow proof cannot produce complete conformance |
| `DKBWS-UPDATE-001`, `DKBWS-UPDATE-002` | Complete migration closure, private tracked origin, proposed classification and separate acceptance/release/adoption records |
| `DKBWS-PROV-001` | Verification and read-only provenance checks precede each file-changing turn's Jujutsu commit |

The browser gate builds subject-empty, generic fixtures through the pinned real renderer. It tests Chromium and WebKit, both appearances, desktop/mobile, Standard/Wide, reload and navigation. It checks measured control geometry, opacity, hover pairs, contrast, Search pseudo-elements and actual SVG centres within `.5` CSS pixels. Negative rendered probes must reject deliberately broken controls. Generic screenshots show these fixtures, not private consumer pages.

The zoom scope is explicit: rendered CSS layout zoom at 200%, root text resize at 200%, and 320 CSS pixel reflow equivalent to a 1280-pixel viewport at 400%. Native browser-chrome zoom and operating-system magnification are not claimed. The existing runtime and appearance suites remain required alongside the new header gate. The draft PR records the exact execution results for its implementation revision; this description alone is not a passing receipt.

## Separate rollout records

| Stage | Current state | Completion evidence |
|---|---|---|
| Consumer implementation | Exact committed origin inspected; tracked intake retained privately | Full origin, pin, hashes and project-owned verification |
| Standard implementation | Reusable candidate prepared for a draft PR | Reviewed code, complete verification and generic screenshots |
| Standard acceptance | Pending | Approved governed issue and explicit decision in the Standard registry |
| Standard release | Pending | Protected exact-revision verification and a published native-immutable release containing this implementation |
| Each consumer adoption | Pending; plans prepared separately | Compatible pin and adapter migration, target checks and protected adoption PR tied to that exact release |

Read-only inventory found 18 consumer manifests: 16 use the Zensical reference profile; one needs a separate MkDocs compatibility assessment; one has no rendered header. Seven have configured private remotes. Of those, Documentation's default branch is protected; six lack default-branch protection. Eleven have no configured remote. Individual names, paths, branches and readiness records are retained privately. No consumer pin changes in this draft.

The separate adoption plans require the accepted containing release first. Each applicable target must also have a reviewable repository and the requested protected PR workflow. Preserve existing target changes, local branding, unknown manifest fields and documented deviations. Use the [header migration](../reference/header-controls-migration.md), rerun the complete target contract and record each result independently. A Standard merge alone cannot establish rollout.

| Parked stage | `blocked_by` | `reopen_when` | `last_checked` |
|---|---|---|---|
| Release-bound consumer PRs | No accepted immutable release contains this candidate; target repository/protection readiness varies | The accepted containing release is verified and each target has its required protected PR workflow | 2026-11-01 |
