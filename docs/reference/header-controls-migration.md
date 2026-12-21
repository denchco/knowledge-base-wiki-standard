---
type: Migration Guide
title: Shared header controls migration
description: Adopt the semantic header controls and their complete browser proof contract.
status: draft
---

# Shared header controls migration

`DKBWS-DESIGN-002` adds a common reference header to Standard Production. It is a reusable candidate for new-Wiki defaults and separately reviewed existing-Wiki migrations. The [promotion review](../project/header-controls-review.md) records the exact consumer origin and the distinct acceptance, release and adoption stages. [SRC-091](../sources.md#src-091)

## Required behaviour

Remove any title margin calculated from the logo width. Reserve the space that the primary sidebar adds to the article inset. When the sidebar collapses, start the title at the same inset as the article and group the menu button with the other actions. Check the Wiki name and scrolled page title against the first character of article text. Repeat with a square logo and a wordmark, across the sidebar breakpoint and in both width modes.

Search, Wide, appearance controls and visible mobile menu/search actions have a `1.6rem` height and `.4rem` rounding. Icon-only controls are square. Do not frame logos as controls. Centre the actual SVG in each icon-only control on both axes within `.5` CSS pixels, even when icon sizes differ. Keep Wide's icon/text group centred with its SVG aligned vertically. Keep native hidden-label and responsive visibility rules.

Carry the shared resting, hover and pointer-down roles and the rules for all controls together. Replace legacy fixed hover colours with the Wiki’s own accent family. The unconfigured reference uses its blue palette. Wide uses bold text and `aria-pressed` for its persistent state. Remove any selected colour override, width-only shadow or inset stripe so it shares the same painted height and edges as every other action. Make the Search icon and shortcut follow the complete control state. Keep keyboard focus visible on a separate outline.

Search's magnifier and shortcut badge remain readable in every state. Normal text and the shortcut badge meet `4.5:1` contrast; meaningful icons and visible focus meet `3:1` against their adjacent background. Keep keyboard operation, search, width selection, appearance switching, reload/navigation and saved preferences intact. The bounded mobile adapter supplies keyboard semantics to the native menu/search labels without replacing their controllers.

The rc.18 implementation used the contrast between each button fill and the header to identify the control. The revised design uses a light, borderless surface with a visible label or recognisable icon. Remove the old four-sided border and check that a shadow or pseudo-element does not draw it again. Preserve the separate outline for keyboard focus. Test rest, hover, press and selected Wide on the actual rendered header. [SRC-117](../sources.md#src-117)

Continue to measure current links in both sidebars. They share a tint with at least 1.2:1 contrast against the sidebar, plus bold text at 4.5:1 against the tint. Keep these links aligned with their siblings.

### Short Wiki name on narrow screens

The candidate pairs `overrides/partials/header.html` with `docs/assets/layout-width.css`. Carry both files together. To use a short name, set `mobile_title` under `[project.extra]` in `zensical.toml`. If the section exists, add only the setting.

```toml
[project.extra]
mobile_title = "Standard"
```

Choose a name that readers recognise. Below `37.5em` (600 CSS pixels by default), the header shows the short name. At wider sizes, it shows the full Wiki name. Omit the setting to use the full name at every width.

Check that assistive technology still receives the full name. Scroll down and check that the page title appears as usual.

### Reproducing a configured accent

Carry the resting action fill into both menus and the Wiki’s secondary surfaces. Check the current page and outline, a governing question, table headings and the targeted source row. Keep the page background and link colours separate. If light text in dark mode needs a darker fill, derive one shared tone from the action colour. Check contrast after rounding the generated colours. Preserve explicit local overrides and verify them against the same limits.

Give `deriveAppearance` the configured seed and inspect the final rounded sRGB roles. Keep the exact seed on the header. Use a light, colour-matched resting fill and small tonal steps between interaction states. Use a common ink that meets 4.5:1 on all fills, including hover and pointer-down. For an unconfigured Wiki, use the light and dark reference blue roles.

Start with the Wiki’s own seed. On a chromatic header, the resting controls use a light tint in the same hue family. Green can yield sage and red can yield pink. A grey seed keeps the controls neutral. A near-white seed can use a slightly darker shade to keep the states visible. The reference generator keeps each rounded fill at least 1.1:1 against the configured header so its tint remains distinguishable. The label, icon and keyboard focus checks provide the accessibility evidence.

When proposing a change to the shared adapter, test the originating palette and unrelated palettes. Include a dark saturated seed, a pale seed and a neutral seed. Check the actual controls in both appearances. A consumer adopting the released adapter repeats the checks on its own rendered pages and preserves its configured seed.

When testing a branded Wiki, inspect the computed styles of its actual controls. Record the four border widths, the lowest text and icon contrast against each state fill, and the keyboard focus contrast against the surface around its ring. Check that a mouse click keeps the button borderless and a keyboard user can still see which control has focus.

## Complete migration

1. Select an accepted, published native-immutable Standard release that contains this change. Resolve its exact tag and full commit; require successful protected verification on that revision. The tonal update follows rc.18 and requires a release containing the borderless treatment. A branch, draft PR or older passing release is not the adoption target.
2. Inspect the target's renderer, profile, existing changes, branding, deviations and repository protection. Preserve consumer-owned content and unknown fields. Record a compatibility assessment for another renderer; do not apply Zensical selectors to it by assumption.
3. Carry the shared theme and width CSS, native Wiki keyboard adapter, appearance generator and preparer, design guidance and exact dependency closure together. Preserve the existing width and palette storage keys and native visibility. Remove superseded local header rules that would override the shared semantics, while retaining unrelated target styles.
4. Carry the header contract, negative fixtures, generic real-renderer fixture and browser runner. Add the gate to the target's complete verification command. Install both matching Chromium and WebKit binaries from its qualified Playwright version. Carry the package/CI commands and complete named-proof receipt mapping; source files alone cannot establish browser proof.
5. For a new Wiki, use the released starter's shared header default with its own branding and subject-empty content. Do not copy Standard or private consumer knowledge into the target. Starter entries remain a planning recipe until the complete target implementation is verified.
6. Regenerate declared derived assets. Run the complete selected-profile target verification, including fresh dependency audits, both-engine header tests and existing reader/appearance/runtime checks. In a maintenance workspace, run the read-only provenance check and commit the migration through Jujutsu.
7. Open a separate protected adoption PR for that Wiki. Record its exact Standard release pin, target commit, verification and compatibility result. After merge, record adoption separately from Standard acceptance and release inclusion. Deploy and verify the public site only when that target's authorised scope includes deployment.

## Browser evidence

Both engines must test both appearances, desktop and mobile, Standard and Wide, reload and navigation. Assert matching dimensions, opaque backgrounds, exact hover pairs including selected Wide, actual SVG centring, readable Search pseudo-elements, keyboard focus and accessible contrast. Deliberately broken geometry, opacity, hover, centring, visibility and contrast must fail the negative fixtures.

Exercise 200% rendered layout zoom, 200% text resize and 320 CSS pixel reflow. Record these exact methods rather than claiming native browser-chrome or operating-system zoom coverage. Preserve the existing reader tests so a passing header fixture cannot hide a search, navigation, preference or content regression.

The complete receipt needs `header-source`, `header-fixtures`, `browser-chromium`, `browser-webkit`, `browser-header-interaction`, `browser-header-reflow`, `browser-header-surface` and `browser-header-tones` for `DKBWS-DESIGN-002`. Missing proof must remain not checked. Older receipts remain historical and do not acquire these proofs automatically.

## Compatibility and rollout

The candidate adds a requirement to the pre-1.0 Standard Production profile. Earlier immutable releases keep their original contracts. Existing Wikis remain on their recorded pins until their own migration passes. The Standard's acceptance registry, immutable release and each consumer adoption record are separate authorities; neither an implementation merge nor a dependency label establishes adoption.
