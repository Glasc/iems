---
name: Colección de IEMs
description: Un banco de pruebas para diez curvas de respuesta en frecuencia.
colors:
  paper: "#f2f0e5"
  paper-deep: "#e6e4d9"
  paper-mid: "#dad8ce"
  paper-line: "#cecdc3"
  ink: "#100f0f"
  ink-soft: "#5f5e59"
  ink-mute: "#b7b5ac"
  night: "#100f0f"
  night-panel: "#1c1b1a"
  night-raised: "#282726"
  night-line: "#343331"
  night-ink: "#cecdc3"
  night-soft: "#878580"
  night-mute: "#575653"
  signal-red: "#af3029"
  signal-orange: "#bc5215"
  signal-yellow: "#ad8301"
  signal-green: "#66800b"
  signal-cyan: "#24837b"
  signal-blue: "#205ea6"
  signal-purple: "#5e409d"
  signal-magenta: "#a02f6f"
  signal-red-night: "#d14d41"
  signal-orange-night: "#da702c"
  signal-yellow-night: "#d0a215"
  signal-green-night: "#879a39"
  signal-cyan-night: "#3aa99f"
  signal-blue-night: "#4385be"
  signal-purple-night: "#8b7ec8"
  signal-magenta-night: "#ce5d97"
typography:
  display:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(2.6rem, 4vw, 3.75rem)"
    fontWeight: 600
    lineHeight: 0.95
    letterSpacing: "-0.04em"
  title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(1.9rem, 2.8vw, 2.55rem)"
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  section:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(2rem, 3.5vw, 2.85rem)"
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  meta-title:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(2.1rem, 3.4vw, 3rem)"
    fontWeight: 600
    lineHeight: 0.96
    letterSpacing: "-0.04em"
  lead:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(0.98rem, 1.15vw, 1.06rem)"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  group:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.015em"
  row-model:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.015em"
  row-model-mobile:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  mobile-body:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "15.5px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  meta-copy:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "normal"
  section-copy:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.95rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  step:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "0.89rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  label:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "11.5px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.05em"
  small:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  data:
    fontFamily: "Spline Sans Mono, ui-monospace, monospace"
    fontSize: "13px"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "normal"
  micro:
    fontFamily: "Spline Sans Mono, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "normal"
rounded:
  xs: "2px"
  sm: "3px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "14px"
  lg: "24px"
  xl: "56px"
components:
  row:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    padding: "0 8px"
    height: "64px"
  row-active:
    backgroundColor: "{colors.paper-deep}"
    textColor: "{colors.ink}"
  stage:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    borderTop: "1px solid {colors.ink}"
    rounded: "0"
    padding: "12px 0 0"
  segment-on:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.xs}"
    padding: "4px 10px"
  chip-on:
    backgroundColor: "{colors.paper-mid}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "4px 8px"
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    padding: "7px 11px"
  theme-toggle:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    size: "30px"
    height: "30px"
    width: "30px"
---

# DESIGN.md — "El banco de pruebas"

## Overview

The page is a measurement sheet, not a gallery. Paper, ink, and ten measured curves; no product photography, no decorative plates, no marketing chrome. Every element earns its place by making a response curve easier to read.

The first viewport states the collection as data: a masthead on the left, and on the right the **fingerprint** — all ten curves overlaid, each in its own signal colour. The atlas follows: ten index rows on the left, one unboxed live plot on the right. Hovering a row repaints the plot. Opening a ficha gives the curve full width, its deviation from the target, and the words that describe it.

The world borrows from plotter printouts, service manuals, and lab notebooks: hairline rules, tabular numerals, no cards, no shadows, no gloss. Flexoki supplies the paper, the ink and eight signal colours. Dark mode is a working mode for listening at night, not an inverted filter: same hierarchy, different ground.

## Colors

Flexoki only. Light: `paper #f2f0e5`, row highlight `paper-deep #e6e4d9`, ink `#100f0f`, secondary `ink-soft #5f5e59`, muted `ink-mute #b7b5ac` for non-text only. Dark: `night #100f0f`, raised `night-panel #1c1b1a`, line `night-line #343331`, text `night-ink #cecdc3`, secondary `night-soft #878580`, muted `night-mute #575653`.

Each piece owns one Flexoki signal colour (`red`, `orange`, `yellow`, `green`, `cyan`, `blue`, `purple`, `magenta`), mapped to the 600 value in light and the 400 value in dark. The accent is used for the piece's sparkline, its curve, its dot, its deviation bars and its fingerprint line. Never for body text: orange and yellow do not meet text contrast on paper.

The target is always neutral and dashed. The comparator is the second piece's own accent. The deviation area is the primary accent at 20% fill. Semantic colour is not used for "good" or "bad": a deviation is information, not a verdict.

Theme: system default, persisted in `localStorage` as `iems-theme`, applied before the first paint by an inline script. The toggle sits in the topbar; `theme-color` follows the active theme.

## Typography

Two self-hosted variable faces:

- **Archivo** 100–900 (width 62–125) for display, titles, body and every UI label. Display is 600 at 94–96% width, tight (−0.04em), 0.95 line-height. The width axis is what keeps the display from reading like a default grotesque.
- **Spline Sans Mono** 400–500 for measured data only: axis ticks, Hz/dB readouts, RMS, band values, fingerprint and sparkline numbers. `font-variant-numeric: tabular-nums`.

Mono is not a costume for "technical". Navigation, buttons, group names, table labels and body copy are set in Archivo. The micro-label floor is 11px; the mono value floor is 11px. Body is 16px on desktop, 15.5px under 640. The ficha paragraph is 0.95rem/1.65. No italic, no faux bold, no third face.

## Layout

Topbar 56px sticky, solid paper, hairline bottom. Intro is a 6.2/5.8 split: headline, lede and a one-line fact strip on the left; the ten-curve fingerprint on the right, anchored by a 1px ink rule. No eyebrow, no kicker, no scroll cue.

Atlas: 5/7 split, gap 28–64px. Left: the table header, group headings, ten 64px rows. Right: a sticky stage at `top: 76px`. The stage is unboxed — a 1px ink rule, the piece name, brand, signature, a metadata strip, the plot, four band values and one action row.

Ficha: full-screen `<dialog>`. Bar 56px sticky with back, previous/next and close. Body 1.45/0.72 split: chart left, meta rail right. The chart is unboxed; its controls are the mode segment and the target segment in the header, the legend and comparator below. Meta is sticky at 76px. At ≤980px the meta drops below the chart; at ≤980px the stage is hidden and rows carry the sparkline. Breakpoints: 1100 (row density), 980 (stack), 640 (labels, chips, bands, protocol).

Protocol: one section head (heading left, note right), four numbered steps in a 2×2 manual grid, then one wide example plot with a caption. The example is a real curve, not a drawing.

## Elevation & Depth

The system is flat. Depth comes from tonal row highlights (`paper-deep`/`night-panel`), 1px hairlines and the ink rule that frames a plot. No box-shadows, no glass, no gradients, no glow, no rounded dashboard cards. The ficha always covers the viewport, so its backdrop is the page background and the dialog opens without an opacity or transform animation: tinting the backdrop or fading the surface produces a full-screen flash between themes.

## Shapes

Radii: 2px for plot dots and segment buttons, 3px for buttons and chips. Plot panels, the stage and the ficha chart are square-cornered and unboxed. Borders are always 1px. Circles are reserved for the accent dot, the data markers and the theme glyphs. Chips are rectangles, not pills.

## Components

**Row** — full-width button; 64px; grid `28 8 1fr 88 44 14`; hairline top; no radius. Hover and active share `paper-deep`; the active row's number, RMS and arrow go to full ink and the dot grows. No coloured left bar. The sparkline is decorative and `aria-hidden`; the accessible name is the piece.

**Stage** — unboxed. Top ink rule, 12px inset, piece title, brand, signature, then a metadata strip (`01 / 08` left, group and rig right) between two hairlines. Plot on paper, readout line below it, four band values, target segment and "Abrir ficha".

**Fingerprint** — ten curves overlaid on one shared plot, each in its signal accent, 1.5px, 78% opacity. No target, no fill: it is the collection's shape, not a verdict. Caption states the normalization.

**Plot** — one shared SVG engine at four densities: 88×28 sparkline (auto Y, no axes), fingerprint (~700×300), stage (~770×350), ficha (~780×440). Axes: 20 Hz–20 kHz log, y −15…+12 dB (curve) or −12…+12 dB (deviation). Grid 10% ink; zero 28%; target dashed 52%. Ghost curves are the rest of the group at 30% muted, hidden in deviation mode.

**Segmented control** — 2px track, 1px border, active segment is ink on paper (or paper on ink in dark), 12px sans. Used for Curva/Desvío and the target.

**Chip** — 3px rectangle, 1px hairline, 5px accent dot, 12px sans. Active: ink border and raised panel. Chips wrap; never truncate a piece name.

**Primary action** — "Abrir ficha ↗": ink fill, paper text, 3px radius, 12.5px sans 600. Hover inverts to outline.

**Ficha meta** — piece title, brand, index line, aka, signature, paragraph, 4-row facts table, three diverging band bars + RMS, source link. Labels are sans; values are sans, numbers mono.

**Theme toggle** — 30px square, 1px hairline, moon in light / sun in dark. `aria-pressed` reflects dark mode.

## Do's and Don'ts

- **Do** keep the curve visible at every size; the sparkline is the row's identity and the fingerprint is the page's.
- **Do** keep the target dashed and neutral; the comparator always carries its own accent.
- **Do** state the source, the rig and the target on the ficha.
- **Do** keep over-ear and in-ear targets separate; over-ear never appears in the in-ear comparator.
- **Do** set labels in Archivo and reserve the mono face for measurements.
- **Do** frame plots with a single ink rule; let the grid carry the rest.
- **Don't** reintroduce watercolour washes, constellation linework, serif display faces or drifting blooms.
- **Don't** put an accent colour in body copy, especially yellow or orange on paper.
- **Don't** hide the measured curve behind a card, a 6px panel, a shadow or a gradient.
- **Don't** add an eyebrow or kicker above a heading; the heading carries its own weight.
- **Don't** use colour to imply a deviation is good or bad.
- **Don't** drop functional text below 11px.
