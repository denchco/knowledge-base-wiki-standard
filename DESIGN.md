---
version: "0.1.0-candidate"
name: "DenchCo Knowledge Base Wiki Standard"
description: "Deterministic DenchCo visual and interaction contract for a production Zensical evidence-linked wiki."
colors:
  primary: "#003f69"
  accent: "#004d80"
  accentDark: "#003f69"
  accentDarker: "#003452"
  accentVisited: "#00436f"
  accentLight: "#4d83a7"
  accentLightest: "#e2ebf0"
  accentTransparent: "rgb(0 77 128 / 10%)"
  accentTransparentStrong: "rgb(0 77 128 / 16%)"
  accentContrast: "#ffffff"
  background: "#ffffff"
  text: "#1f2933"
  muted: "#52606d"
  border: "#aab7c0"
  surface: "#ffffff"
  headerSurface: "#ffffff"
  headerText: "#1f2933"
  headerControlSurface: "#e2ebf0"
  headerControlText: "#1f2933"
  selectedBackground: "#e2ebf0"
  headerHover: "#d9e7f0"
  headerHoverText: "#1f2933"
  headerPressed: "#c7dce9"
  headerPressedText: "#1f2933"
  darkHeaderSurface: "#18242a"
  darkHeaderText: "#e5eef1"
  darkHeaderControlSurface: "#253640"
  darkHeaderControlText: "#e5eef1"
  darkSelectedBackground: "#253640"
  darkHeaderHover: "#304451"
  darkHeaderHoverText: "#e5eef1"
  darkHeaderPressed: "#3a5060"
  darkHeaderPressedText: "#e5eef1"
  tableHeader: "#e2ebf0"
  link: "#004d80"
  conditional: "#a15c00"
  success: "#007f3b"
  warning: "#d5281b"
  darkPrimary: "#d0e8ff"
  darkAccent: "#83c4ff"
  darkAccentDark: "#abd6ff"
  darkAccentDarker: "#d0e8ff"
  darkAccentVisited: "#9ed0ff"
  darkAccentLight: "#6aabe4"
  darkAccentLightest: "#253640"
  darkAccentTransparent: "rgb(131 196 255 / 10%)"
  darkAccentTransparentStrong: "rgb(131 196 255 / 16%)"
  darkAccentContrast: "#111a1e"
  darkBackground: "#111a1e"
  darkSurface: "#18242a"
  darkText: "#e5eef1"
  darkMuted: "#b5c2c9"
  darkBorder: "#798f9a"
  darkFocus: "#abd6ff"
  darkFocusContrast: "#111a1e"
  darkConditional: "#edbc74"
  darkSuccess: "#90d7aa"
  darkWarning: "#ffa69e"
typography:
  body:
    fontFamily: "system-ui"
    fontSize: "1rem"
    lineHeight: "1.6"
  heading:
    fontFamily: "system-ui"
    fontWeight: "700"
    lineHeight: "1.25"
rounded:
  sm: ".2rem"
  md: ".35rem"
  lg: ".5rem"
  componentRadius: ".35rem"
  componentRadiusSmall: ".2rem"
  componentRadiusLarge: ".5rem"
  diagramNodeRadius: "5px"
  headerControlRadius: ".4rem"
spacing:
  compactDataFontSize: ".64rem"
  diagramTextSize: ".64rem"
  diagramEmphasisLineWidth: "3px"
  diagramLabelMaskWidth: "4px"
  componentBorderWidth: "1px"
  technicalFrameBorderWidth: "1.75px"
  headerTitleContentRailOffset: "12.5rem"
  headerControlHeight: "1.6rem"
  sourceRowRailWidth: ".25rem"
  accentRailWidth: ".3rem"
  layoutWidthControlContentRailOffset: "2rem"
  listMarkerIndent: "1.2rem"
  listMarkerSize: "1em"
  sequentialMenuRailWidth: "1.5px"
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  page:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text}"
  link:
    textColor: "{colors.link}"
  link-active:
    textColor: "{colors.accentDarker}"
  link-visited:
    textColor: "{colors.accentVisited}"
  highlight-subtle:
    backgroundColor: "{colors.accentLightest}"
  interactive-rest:
    backgroundColor: "{colors.accentTransparent}"
  interactive-selected:
    backgroundColor: "{colors.accentTransparentStrong}"
  accent-on-color:
    textColor: "{colors.accentContrast}"
  status-conditional:
    textColor: "{colors.conditional}"
  status-success:
    textColor: "{colors.success}"
  status-warning:
    textColor: "{colors.warning}"
  table-header:
    backgroundColor: "{colors.tableHeader}"
    textColor: "{colors.text}"
  navigation-active:
    textColor: "{colors.accentDark}"
    backgroundColor: "{colors.selectedBackground}"
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.surface}"
  button-primary-hover:
    backgroundColor: "{colors.accentDark}"
    textColor: "{colors.surface}"
  focus-ring:
    backgroundColor: "{colors.accentDark}"
  muted-text:
    textColor: "{colors.muted}"
  governing-question:
    backgroundColor: "{colors.accentLightest}"
    textColor: "{colors.accent}"
  bordered-panel:
    backgroundColor: "{colors.border}"
  diagram-boundary:
    backgroundColor: "{colors.accentLight}"
  header-control:
    backgroundColor: "{colors.headerControlSurface}"
    textColor: "{colors.headerControlText}"
  header-control-hover:
    backgroundColor: "{colors.headerHover}"
    textColor: "{colors.headerHoverText}"
  header-control-pressed:
    backgroundColor: "{colors.headerPressed}"
    textColor: "{colors.headerPressedText}"
  dark-header-control:
    backgroundColor: "{colors.darkHeaderControlSurface}"
    textColor: "{colors.darkHeaderControlText}"
  dark-header-control-hover:
    backgroundColor: "{colors.darkHeaderHover}"
    textColor: "{colors.darkHeaderHoverText}"
  dark-header-control-pressed:
    backgroundColor: "{colors.darkHeaderPressed}"
    textColor: "{colors.darkHeaderPressedText}"
  header:
    backgroundColor: "{colors.headerSurface}"
    textColor: "{colors.headerText}"
  search-button:
    backgroundColor: "{colors.background}"
    textColor: "{colors.text}"
  dark-page:
    backgroundColor: "{colors.darkBackground}"
    textColor: "{colors.darkText}"
  dark-link:
    textColor: "{colors.darkAccent}"
  dark-link-active:
    textColor: "{colors.darkAccentDarker}"
  dark-link-visited:
    textColor: "{colors.darkAccentVisited}"
  dark-highlight-subtle:
    backgroundColor: "{colors.darkAccentLightest}"
  dark-interactive-rest:
    backgroundColor: "{colors.darkAccentTransparent}"
  dark-interactive-selected:
    backgroundColor: "{colors.darkAccentTransparentStrong}"
  dark-accent-on-color:
    textColor: "{colors.darkAccentContrast}"
  dark-status-conditional:
    textColor: "{colors.darkConditional}"
  dark-status-success:
    textColor: "{colors.darkSuccess}"
  dark-status-warning:
    textColor: "{colors.darkWarning}"
  dark-table-header:
    backgroundColor: "{colors.darkAccentLightest}"
    textColor: "{colors.darkText}"
  dark-navigation-active:
    textColor: "{colors.darkAccentDark}"
    backgroundColor: "{colors.darkSelectedBackground}"
  dark-button-primary:
    backgroundColor: "{colors.darkAccent}"
    textColor: "{colors.darkAccentContrast}"
  dark-button-primary-hover:
    backgroundColor: "{colors.darkAccentDark}"
    textColor: "{colors.darkAccentContrast}"
  dark-focus-ring:
    backgroundColor: "{colors.darkAccentDark}"
  dark-muted-text:
    textColor: "{colors.darkMuted}"
  dark-governing-question:
    backgroundColor: "{colors.darkAccentLightest}"
    textColor: "{colors.darkAccent}"
  dark-bordered-panel:
    backgroundColor: "{colors.darkBorder}"
  dark-diagram-boundary:
    backgroundColor: "{colors.darkAccentLight}"
  dark-panel:
    backgroundColor: "{colors.darkSurface}"
    textColor: "{colors.darkText}"
  dark-header:
    backgroundColor: "{colors.darkHeaderSurface}"
    textColor: "{colors.darkHeaderText}"
  dark-search-button:
    backgroundColor: "{colors.darkBackground}"
    textColor: "{colors.darkText}"
  dark-brand:
    textColor: "{colors.darkPrimary}"
  dark-focus-indicator:
    backgroundColor: "{colors.darkFocus}"
    textColor: "{colors.darkFocusContrast}"
---

# Design Contract

This is the deterministic DenchCo reference shell consolidated from the mature Regulation 28, NHS Data Sharing, Risk Appetite, Palantir, and EPMA scaffold implementations. Zensical owns the production header, native appearance selection, navigation, search, responsive drawers, typography, and page outline. DenchCo assets add governed tokens, content components, Graphify presentation, and the Standard/Wide preference.

The shell may look identical across topics. The topic's reader model, navigation labels, source schema, evidence records, synthesis, and generated views must be rebuilt from the new subject rather than copied from a reference corpus.

## Token Contract

- `accentDark`, `accentDarker`, `accentVisited`, `accentLight`, `accentLightest`, `accentTransparent`, `accentTransparentStrong`, and `accentContrast` form one complete, replaceable accent family.
- `conditional`, `success`, and `warning` are semantic states, not alternate brand colours.
- `componentRadiusSmall`, `componentRadius`, and `componentRadiusLarge` bound rectangular corners at `.2rem`, `.35rem`, and `.5rem`.
- `diagramNodeRadius` governs Mermaid boxes; `diagramEmphasisLineWidth` distinguishes an explicitly stronger authoritative relationship from ordinary technical lines; `diagramLabelMaskWidth` is a downstream legibility fallback and never makes a line routed through text acceptable.
- `componentBorderWidth`, `technicalFrameBorderWidth`, `sourceRowRailWidth`, and `accentRailWidth` govern every visible line. The Graphify pane rail is `1.75px`; the iframe inside it is borderless.
- `layoutWidthControlContentRailOffset` right-aligns the Standard/Wide control with the central body/content rail.
- `headerTitleContentRailOffset` reserves the difference between the expanded and collapsed article insets. The primary column takes `12.1rem`. The text inset grows from `.8rem` to `1.2rem`. The logo fits inside the reserved space.
- `listMarkerIndent` puts a body-scale square marker on the body-text rail; `listMarkerSize` keeps the marker visually equal to its list text.
- `compactDataFontSize` and `diagramTextSize` keep Mermaid labels at the same reduced scale as tables.
- `sequentialMenuRailWidth` governs the quiet grey in-page progress menu; only the active section takes the accent.
- Full pill radii are reserved for compact status labels.
- Diagram text follows reduced table text sizing; ordinary body copy remains the renderer baseline.

The unconfigured DenchCo Standard Wiki uses the public Documentation Wiki's DenchCo blue family, anchored to `#004d80`, on a white page. Its existing `docs/assets/brand/denchco-wordmark.png` supplies the header logo and favicon.

The header wordmark remains unframed: no added control background, border or rounded container surrounds it. Its source pixels remain unchanged. This branding belongs to the Standard and Documentation Wikis. The subject-empty starter retains its own identity and excludes the wordmark. Review each consumer's logo against its own header surface without turning the logo into an action control.

A consumer using the manual adapter may replace the complete accent family in this file and `docs/assets/theme.css`, then regenerate Graphify. A consumer selecting the configurable adapter uses the generated roles described below. Do not alter Zensical chrome structure to create a topic identity.

## Appearance

Fresh desktop readers receive Wide layout. An explicit appearance configuration may select Standard initially; saved Standard or Wide choices take precedence. Missing, invalid or unavailable storage falls back to the configured width, or Wide without configuration. Mobile layouts remain contained and retain the saved desktop choice.

The reference adapter offers native Zensical light (`default`) and dark (`slate`) palettes. Light remains the initial Standard appearance; a consumer may choose another initial palette and records that choice here. The native sun/moon control sits immediately before Wide, names the action it performs, retains keyboard focus and remains visible on mobile when Wide is hidden. Zensical owns the saved preference and its navigation/reload behaviour; do not add a competing storage key or appearance controller.

For the qualified Zensical UI, reflect the resolved native body scheme into the corresponding radio's checked state on initialisation and scheme changes. This repairs keyboard entry after preference restoration without dispatching events, moving focus or writing preference storage. Verify the selected radio and visible focus before the first toggle interaction, including after reload and navigation in both appearances.

The unprefixed `colors` tokens define the light family; `dark`-prefixed tokens in the same supported map define the dark family. Surface, foreground, accent, visited, focus and status roles must remain legible in both appearances. Recompute renderer and width-control aliases on the scheme-bearing body, rather than inheriting colours already resolved on `:root`. Verify at least 4.5:1 for normal text and 3:1 for non-text interactive boundaries, including translucent selected states. Graph search and unchecked filters use the focus colour for an explicit interactive boundary; the quieter border colour remains decorative.

Mermaid keeps its ordinary source-level node treatment and semantic roles; shared theme variables maintain label, connector and marker contrast. Both graph views inherit a same-origin parent's native scheme, or use the saved native preference and configured initial palette when opened directly. Graph appearance changes update colours in place and preserve selection and camera position. A graph colour remains a navigation aid, never new evidence.

Verify both appearances at desktop and mobile widths, control order, keyboard operation, persistence after navigation and reload, search readability, diagrams, both graph views and no page overflow. Adopting this adapter is an explicit consumer change: add the two native palettes, complete named colour families, graph bridge assets and browser assertions together. It changes no source identity, knowledge content, deployment or consumer pin automatically.

## Header controls

Use the resting header action fill for the current page, current outline entry, governing question, table headings and targeted source row. The reference fills are `#e2ebf0` in light mode and `#253640` in dark mode. A configured brand with light buttons in dark mode uses a darker tone of the same fill for those surfaces. Keep text readable and preserve explicit local choices. Hovering or pressing a button changes only that control.

Align the visible Wiki title and the scrolled page title with the first line of article text. When the sidebar collapses, the title starts at the smaller text inset. Keep the menu button with the other actions. Measure the text itself before and after scrolling, resizing and switching width. Changing logo proportions must leave the alignment intact.

Below `37.5em` (600 CSS pixels by default), this Wiki shows **Standard** in the header. The optional `mobile_title` changes only the visible Wiki name. Keep the full name for assistive technology and the usual page title on scroll. Both names use the same colours and alignment.

The candidate `DKBWS-DESIGN-002` contract is the default reference header for new Wikis after release. Existing Wikis adopt it through the [header migration](docs/reference/header-controls-migration.md).

Search, Wide, the native appearance actions, and visible mobile menu/search actions share `headerControlHeight: 1.6rem` and `headerControlRadius: .4rem`. Icon-only controls remain square. Keep logos outside that control treatment. Preserve the renderer's hidden-label and responsive visibility rules; a centring rule must not force hidden labels to display.

The header keeps the Wiki’s configured brand colour in both appearances. Use a light tint of that colour for the controls. Keep grey seeds neutral. Use a shade of the same colour when a seed near white leaves too little room for a visible tint. Search, Wide, the appearance switch and the mobile actions share the same resting, hover and pointer-down roles. Use the reference blue family for an unconfigured Wiki. The Search shortcut follows its control’s current fill and ink. A bold label and `aria-pressed="true"` identify selected Wide.

Use a borderless surface for each header action, including selected Wide. The visible label or icon identifies the control. Set all four border widths to zero. Keep the surface free of outline, stripe and shadow in pointer states. Show a separate outline on keyboard focus. Text and the Search shortcut need 4.5:1 contrast against the fill. Meaningful icons need 3:1 against the fill and the focus indicator needs 3:1 against its adjacent surface.

Centre each icon-only control's actual SVG on both axes within `.5` CSS pixels of its control, independently of the SVG's size. Keep Wide's icon/text group centred with its SVG aligned vertically. Retain native appearance radios and preference storage. Mobile menu/search labels retain native toggle behaviour and gain keyboard access without duplicate navigation listeners. Preserve visible focus, Enter/Space operation, search, width selection, appearance switching, reload and navigation persistence.

Verify Chromium and WebKit independently. Cover light/dark, desktop/mobile, Standard/Wide, rendered layout zoom, text resizing, narrow reflow, reload and navigation. Require matching geometry, opaque states, exact hover pairs, SVG centring and readable Search pseudo-elements. Normal text and shortcut labels require 4.5:1 contrast; icons and visible focus require 3:1 against actual adjacent surfaces. Report the tested zoom mechanism; do not claim untested browser-chrome or operating-system controls.

## Content And Navigation

- Use one governing question and answer-first routes when the topic is a decision, comparison, compliance, purchase, build, migration, or operational interpretation.
- Mark every displayed governing-question callout as `governing-question`; render both its inline-start rail and all question text in the active accent colour at every supported viewport. Give the question paragraph equal space inside all four border edges. The reference style uses `.6rem` padding and zero paragraph margin. Preserve the inset when text wraps. When the Wiki declares one canonical question, use that governed component for every verbatim repetition in its bounded reader set. Keep paraphrases and unrelated quotations neutral.
- Keep entry pages concise and route to canonical detail.
- Use square list markers aligned to the body-text rail, restrained sequential navigation, contextual links, and stable source-row anchors.
- Render registered source citations as numeric superscripts: `SRC-002` displays as `002` with its leading zeroes preserved. Each number is an independently focusable native link to its exact source-register row, with the full identity in its accessible name. Adjacent citations use comma-and-space separators in authored order; compact ranges retain their displayed endpoints. Preserve canonical Markdown, explanatory notes and full source-register row identities. Keep visible keyboard focus and active-theme contrast; reject the former bracket presentation unless an explicit scoped deviation applies.
- Keep reference navigation free of lifecycle status icons and tooltips, including the renderer's fallback information icon. Preserve source lifecycle metadata, page titles, subtitles, page icons, section controls and keyboard access. The pinned `overrides/partials/nav-item.html` adapter removes status output only; carry it with the `custom_dir` setting.
- Do not rely on navigation alone for discoverability; canonical pages need contextual inbound links and LLM routing links.
- Avoid marketing heroes, nested cards, decorative panels, and prose that overstates evidence.
- Tables, Mermaid diagrams, and Graphify frames use named border and radius tokens only.
- Canonical Mermaid diagrams begin with Mermaid's ordinary node treatment. Do not add diagram-level `init`, `class`, `classDef`, `style`, or `linkStyle` directives merely to restyle ordinary entry or architecture nodes; labels, order, accessible descriptions, and adjacent prose carry their authority semantics. The existing `kb-source`, `kb-evidence`, `kb-snapshot`, `kb-normative`, `kb-canonical`, `kb-product`, `kb-derived`, `kb-consumer`, and `kb-verification` grammar remains an optional compatibility mechanism when a material distinction genuinely requires visual reinforcement. It is not the default and may never be the only carrier of meaning.
- Canonical entry and architecture diagrams use one top-to-bottom reading direction, Mermaid's native `basis` connectors, consistent rectangular node geometry, ordinary arrows, and no edge labels. Other reference diagrams use no more than five nodes and five visible relationships. The single bounded three-product fan-out may use up to seven nodes and eight visible relationships and counts as one coordinated branch group. Reference diagrams inherit the renderer's node, rank, and padding defaults. Only bounded overrides proven necessary to fit the content rail or preserve legibility may depart from those defaults, and the reason must be recorded. The reference Human, Agent, and Graph fan-out uses exactly `flowchart.nodeSpacing: 40` because the renderer's 50px default exceeds the governed mobile ceiling under Linux Chromium text metrics; no other diagram-level initialization is permitted on those canonical diagrams. Put finer distinctions in nearby prose or a separate diagram.
- When Human, Agent, and Graph surfaces are all shown, use three separately labelled sibling boxes, each reached directly from canonical knowledge. Where verification follows, each path rejoins it. Their visual separation does not make them separate canonical corpora or evidence authorities.
- No connector may intersect a node label or cluster title, and nodes may not overlap. Prefer cluster-free flows on narrow content rails; use a subgraph only when nesting is itself material and rendered checks prove its title and contents remain clear.
- Canonical diagrams preserve accessible titles/descriptions and material path order while fitting the content rail at desktop, tablet, and mobile widths. The diagram surface is centred within the content rail whenever its intrinsic width fits. Contained scrolling is a downstream fallback, not a simplification target. After labels have been shortened and the exact bounded 40px three-product node spacing applied, the branch may exceed the 390px reference content rail by no more than 60px; safe centring falls back to start alignment for the oversized surface, the pane opens at its horizontal centre, and no page overflow is created.
- The unconfigured header uses the reference blue control family. The configured header keeps the exact brand colour and derives its control states from that brand. Both sidebars use the same scheme-specific selection tint and bold current text.
- Mermaid `12.4.1` with qualified KaTeX `0.19.1`, vis-network `10.1.2`, and 3d-force-graph `1.80.1` are local
  production dependencies. `prepare:runtime` publishes their browser bundles
  before Zensical starts, and `mermaid-adapter.js` injects
  the governed radius, text, and line tokens into Zensical's closed diagram
  shadow root. Outer-page Mermaid selectors and the renderer CDN fallback are
  not accepted as the production implementation.

## Production Boundary

- Renderer: exactly pinned Zensical production in `pyproject.toml` and `uv.lock`.
- Diagram and graph runtimes: exactly pinned local Mermaid, vis-network, and
  3d-force-graph packages in `package-lock.json`; no public-CDN fallback is part
  of the production contract.
- Hosting: no deployment adapter is selected in this candidate; hosting remains separate from the portable knowledge contract.
- Source control: Git interoperability plus local JJ phase provenance; GitHub publication is a separate release action.
- Material for MkDocs is absent from this production path; an existing-project compatibility adapter may preserve it without changing the Zensical-first reference.
- Verification covers strict build, deterministic tokens, generated artifacts,
  Graphify 2D/3D and six relationship layers, local browser runtimes, Playwright
  `1.65.0` rendered desktop/mobile geometry, pixel checks, controls, overflow,
  and public-CDN exclusion. Deployment and public HTTP health are separate
  release-adapter gates.

## Configurable appearance

The optional appearance adapter is accepted as reusable and included in immutable `v0.1.0-rc.6`. It operates under the existing design and verification requirements. The [technical review](docs/project/configurable-appearance-review.md) records its origin, repairs and acceptance. Consumer adoption remains a separate authorised action.

Use `config/wiki-appearance.json` as the input for a consumer that selects the adapter:

```json
{
  "schemaVersion": "1.0",
  "accent": "#e1efdd",
  "appearance": "light",
  "width": "wide"
}
```

The example accent belongs to the originating consumer. Light appearance and Wide layout are the reference defaults. Without this file, the Standard keeps its declared renderer palette and uses Wide as the fresh desktop fallback. Existing consumers retain their pinned contract until adoption; saved reader choices remain valid.

Run `npm run prepare:appearance` before the renderer. The command writes only generated assets under `docs/assets/appearance/` and `zensical.appearance.toml`. Build from that generated configuration. The live-config preparer uses it too. Keep these paths ignored and listed as derived outputs in verification. Do not edit generated colours or reorder native palettes by hand.

The shared module keeps the exact accent on the header. The resting button fill supplies the secondary tint for menus and article highlights. It derives matching OKLCH colour roles, reducing chroma only when sRGB requires it, then checks contrast after rounding to the final hex values. The generator checks text against the shared tint in each appearance. Graph publication reads the same configuration. Native Zensical still owns appearance storage, and saved reader choices take precedence over configured initial settings. Preserve the canonical palette order because Zensical saves a radio index. The generator selects the fresh default with native `media = "all"` and `media = "not all"`, independent of the operating-system theme. It never reorders radios or writes preference storage. The width control retains its existing storage key and uses the configured fallback when storage is missing, invalid or unavailable.

The unit fixtures cover pale, dark, saturated and neutral inputs, invalid configuration, deterministic output, final-colour contrast and native configuration generation. The browser fixtures build real pinned Zensical pages. They cover light/wide and dark/standard defaults, native saved preferences before adoption and after default changes, visible brand surfaces and 390px containment. Existing consumers must carry the complete adapter closure and verify their own content before adopting it.
