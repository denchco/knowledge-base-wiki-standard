---
name: wiki-standard
description: Create or maintain an evidence-governed Knowledge Base Wiki using the DenchCo Wiki Standard, or inspect its conformance. Use for an explicit DenchCo Wiki request or a repository with .wiki-standard.yaml.
---

# Wiki Standard

Use the target repository's `AGENTS.md`, `.wiki-standard.yaml`, declared specification, LLM entry point, and project status. They define its selected profile and local choices. This plugin supplies workflow guidance, not normative authority or a subject corpus.

## Select the workflow

- **New Wiki.** A request to create a Wiki from `https://github.com/denchco/knowledge-base-wiki-standard` goes straight to `prompts/instantiate-wiki.md` in the trusted Standard checkout. For older resolver checkouts that import YAML at startup, run `npm ci` first. Use `npm run standard:stack -- resolve --json` to verify the latest published immutable release, exact commit and successful Verify run. Read the selected revision and install its frozen locks there. Never substitute branch HEAD. Use the independent starter and the user's subject. Keep a blank start free of invented evidence.
- **Check for updates.** In the trusted checkout with its locked npm dependencies installed, run `npm run standard:stack -- check <wiki> --json`. Report the relation and both identities. The check leaves the pin and files untouched. It cannot prove local file integrity or conformance.
- **Authorised update.** Follow `prompts/update-wiki.md` at the chosen release. Compare the complete file inventory with `npm run wiki:update:review` when the exact recipe exists. Review additions and removals, including both sides of a rename. Preserve the corpus, evidence, unknown fields, deviations, stronger controls and local settings. Qualify the target and its rollback before recording adoption. Release, publication and deployment each need their own authority.

For new original prose, use the target's mapped authoring policy and its pinned Standard. Where that revision adopts the ASD-STE100-inspired 80% default, apply it as a pragmatic style preference. Preserve meaning, exact source forms and local requirements. Do not claim a computed or official compliance score, impose a newer policy on an older pin, or trigger a retrospective rewrite.

For maintenance, use Graphify query-first when available, then the smallest canonical source set needed. Preserve unknown OKF fields and deviations. Register evidence before using it as authority. Use the pinned Standard's read-only conformance CLI and report applicable checks honestly. Never infer release publication or consumer adoption from an accepted proposal.

When the adopted revision requires reader defaults, verify Wide for fresh desktop readers and numeric superscript source citations. Preserve saved reader choices, full accessible source identities, exact source-row targets and explanatory notes. Check all generated reader citations and require every applicable evidence obligation before reporting complete conformance. Older consumer pins retain their contract until adoption.

Finish the requested scope. Ask material clarifications one at a time. Under an adopted revision with the development-cycle policy, assess the continuing Wiki subject, evidence and content maturity after every development cycle. Suggest no more than three prioritised content-first updates using `Proposed update:`, `Why it matters:` and `Done when:`, or state `No further grounded content update is available.` A failed or unrun required check takes priority over optional content. Check relevant handoff evidence and do not repeat completed work. Reopen parked work only with its declared trigger, new evidence or explicit instruction. Suggestions do not authorise execution and must not become filler. Older pinned consumers retain their adopted policy. Use the target's verified canonical HTTP(S) Wiki origin for reader navigation.

The bundled Stop hook is optional. It does nothing without the project's explicit `.codex/wiki-standard-stop.json` opt-in and host hook trust. Packaging or installation does not authorise trust, enablement, marketplace edits or settings changes. Follow the pinned Standard's `docs/llm-wiki/codex-adapter.md` only when setup is requested. Its checks cover captured message links and handoff structure; the agent must still assess goal relevance, completion, provenance and evidence. A hook warning is not a verification pass.
