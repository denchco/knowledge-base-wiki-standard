# Contributing

This candidate accepts implementation-led proposals and defect reports through issues. Unsolicited code pull requests are not yet open; maintainers will explicitly invite an implementation change after intake when appropriate.

Use **Report a defect** for an ordinary reproducible fault. No implementation or proposal record is required. Report suspected vulnerabilities through the private security route.

## Propose a reusable change

Use one tracked JSON record under `standard-proposals/` when a user-authored consumer implementation exposes a potentially reusable pattern or Standard defect. Preserve the originating project, full Git-compatible implementation commit, optional JJ change ID, and pinned Standard revision, then describe the problem and outcome, proposed reuse class, affected contract, dependencies and simpler fallback, implementation evidence, accessibility/browser results, verification fixture, disclosure/licensing state, and migration impact. A requirement ID may be `unknown` or `new-requirement` at intake; the maintainer assigns stable normative wording before acceptance.

Describe the shared behaviour in the proposal title and intended outcome. Use the originating Wiki's settings, colours and screenshots as implementation evidence. Identify which choices belong to each Wiki.

For an appearance change, name the configured colour or design token that controls the result. Explain how the same rule works with another palette. Compare the rendered result with a working earlier implementation when one is available. Show how light and dark appearances affect the result, and report the relevant measurements. For example, a header-control proposal can specify how to derive the control tones from the Wiki's accent. The example palette and its measured contrast belong in the evidence.

Use these same instructions when a maintainer invites an implementation pull request. Include the applicable requirement, migration impact, and verification results for the reviewed revision.

After the verified implementation is committed, use:

```sh
npm run standard:proposal -- new <slug>
npm run standard:proposal -- check <id>
npm run standard:proposal -- prepare <id>
npm run standard:proposal -- show <id>
npm run standard:proposal -- record <id> --approve <sha256> --by <authority>
npm run standard:proposal -- open <id>
```

`prepare` creates only a disposable sanitised payload under ignored `output/standard-proposals/`. `show` presents the exact repository, title, labels, body, stable hidden marker, governed form SHA-256, and payload SHA-256. Approval is valid only for both recorded digests; any payload or form edit invalidates it. `open` searches open and closed issues by marker, verifies the published `standard-change.yml` form and `standard-change` label, then opens the governed form. The user performs GitHub's final submission. If the form or label is unavailable, or the network outcome is ambiguous, stop and reconcile by marker; never substitute an automatic issue write.

After submission, record the matching issue URL locally and close the turn with the repository's JJ phase. Later use `record` only for an explicit Standard decision, immutable release mapping, or separately authorised consumer adoption, and use `sync --check` for read-only reconciliation. The Standard registry, not issue open/closed state, is authoritative for acceptance and release inclusion.

Filing a proposal does not promote the pattern. It remains `experimental` or project-owned until maintainer review classifies it as `project-specific`, `reusable`, `preferred`, or `core`. Do not upload patches, screenshots, or evidence automatically. The tracked record remains authoritative; generated payloads are recreatable output.

Issue authority does not authorize a pull request, release, publication, migration, consumer pin change, adoption, or conformance change. Each remains a separate reviewed action and, where it changes persistent files, a separate JJ-recorded turn.

Do not include secrets, personal or confidential data, or vulnerability details. Use [GitHub private vulnerability reporting](https://github.com/denchco/knowledge-base-wiki-standard/security/advisories/new) for security reports.

A change is complete when it identifies affected requirements and profiles, updates canonical specification and agent context, adds or changes diagnostics and fixtures, records migration impact, updates the log/changelog, and passes `npm run verify` without rewriting canonical source.

Generated files are never edited as substitutes for canonical inputs. Topic-specific preferences remain local unless their reuse class and fallback are demonstrated.

## Pull request evidence

Use the pull request template. Give the reader or maintainer need under Change. Under Evidence, set `Tested revision:` to the full PR head commit on one line. Start a separate line with `Checks:` and give the commands, results and limitations. Update both lines after each push. Quote only safe evidence.

For specification, profile or schema changes, identify stable requirement IDs under Requirements. Describe applicability, verification and migration. Include a changelog entry and a changed fixture or test. If the outcome only permits a manual check, start a line under Verification with `Manual only:` and explain the reason and procedure. For tooling and governance changes, complete Migration even when local pins stay unchanged. Review dependency changes with the Dependency Review check.

Verify uses the base revision of the review checker. Workflow, tooling, dependency, governance, manifest, publication and contract changes require sign-off. An authorised maintainer other than the PR author reviews the exact tested head on GitHub. When the sole maintainer opens their own PR, they may record approval as a separate PR comment containing only `Approve <full-head-SHA>`. A newer `Withdraw <full-head-SHA>` comment cancels that approval. The trusted checker lists maintainer account IDs. Update the list through review before granting another maintainer access.

Rerun Verify after a comment, withdrawal or review. The job checks the live PR and reports technical results even when sign-off is pending. It fails until the current head has the required evidence. Dependabot changes confined to dependency files or pinned workflows use CI results for test evidence and still require a maintainer review. Only the owner can authorise a release or adoption.
