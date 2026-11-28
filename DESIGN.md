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
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "clamp(2.65rem, 5.6vw, 4.9rem)"
    fontWeight: 600
    lineHeight: 0.94
    letterSpacing: "-0.045em"
  title:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "clamp(1.7rem, 2.6vw, 2.35rem)"
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: "-0.035em"
  section:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "clamp(2rem, 4vw, 3.1rem)"
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: "-0.04em"
  meta-title:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "clamp(2.1rem, 3.4vw, 3rem)"
    fontWeight: 600
    lineHeight: 0.96
    letterSpacing: "-0.04em"
  lead:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "clamp(0.98rem, 1.2vw, 1.08rem)"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  group:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "1.05rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.015em"
  row-model:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.015em"
  row-model-mobile:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.015em"
  mobile-body:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "15.5px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  meta-copy:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "0.93rem"
    fontWeight: 400
    lineHeight: 1.65
    letterSpacing: "normal"
  section-copy:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "0.94rem"
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: "normal"
  step:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: "normal"
  small:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "normal"
  body:
    fontFamily: "Hanken Grotesk, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  label:
    fontFamily: "Spline Sans Mono, ui-monospace, monospace"
    fontSize: "11px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "0.1em"
  data:
    fontFamily: "Spline Sans Mono, ui-monospace, monospace"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: 1.4
    letterSpacing: "normal"
rounded:
  xs: "2px"
  sm: "3px"
  md: "4px"
  lg: "6px"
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
    backgroundColor: "{colors.paper-deep}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "28px"
  segment-on:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.xs}"
    padding: "5px 9px"
  chip-on:
    backgroundColor: "{colors.paper-mid}"
    textColor: "{colors.ink}"
    rounded: "{rounded.sm}"
    padding: "4px 7px"
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.sm}"
    padding: "8px 11px"
  theme-toggle:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    size: "32px"
    height: "32px"
    width: "32px"
---

# DESIGN.md — "El banco de pruebas"

## Overview

The page is a measurement bench, not a gallery. The interface is paper and ink, the curves are the colour, and every display decision serves one job: making a measured frequency response readable next to a reference.

The mechanism is the **live index**: ten rows on the left, one large plot on the right. Hovering or focusing a row repaints the plot with that piece against its target. The plot is the hero; there is no decorative illustration layer.

The world borrows from plotter printouts, service manuals and lab notebooks — hairlines, tabular numerals, generous negative space, no gloss. Flexoki supplies the paper, the ink and eight signal colours. Dark mode is a working mode for listening at night, not a inverted filter: the same hierarchy, different ground.

## Colors

Flexoki is the only palette. Light: `paper #f2f0e5`, panels `paper-deep #e6e4d9`, ink `#100f0f`, secondary `ink-soft #5f5e59` (≥5:1 on paper and on panels), muted `ink-mute #b7b5ac` for non-text only. Dark: `night #100f0f`, panels `night-panel #1c1b1a`, raised `night-raised #282726`, text `night-ink #cecdc3`, secondary `night-soft #878580`, muted `night-mute #575653`.

Each piece owns one Flexoki signal colour (`red`, `orange`, `yellow`, `green`, `cyan`, `blue`, `purple`, `magenta`), mapped to the 600 value in light and the 400 value in dark. The accent is used for the piece's sparkline, its curve, its dot, its active row rule and its deviation bars. Never for body text: orange and yellow do not meet text contrast on paper.

The target is always neutral and dashed. The comparator is the second piece's own accent. The deviation area is the primary accent at 20% fill. Semantic colour is not used for "good" or "bad": a deviation is information, not a verdict.

Theme: system default, persisted in `localStorage` as `iems-theme`, applied before the first paint by an inline script. The toggle sits in the topbar; `theme-color` follows the active theme.

## Typography

Two self-hosted variable faces:

- **Hanken Grotesk** 400–700 for display, titles and body. Display is 600, tight (−0.045em), 0.94 line-height. The second line of the hero is `ink-soft`, not a second colour.
- **Spline Sans Mono** 400–500 for every number, unit, eyebrow, label, axis tick and source. `font-variant-numeric: tabular-nums`.

The micro-label floor is 11px. Labels are uppercase mono at 11px with 0.08–0.12em tracking. Body is 16px on desktop, 15.5px under 640. The ficha paragraph is 0.93rem/1.65. No italic, no faux bold, no third face.

## Layout

Topbar 56px sticky, solid paper, hairline bottom. Intro: one column, max 1440px, title, one paragraph, one cue. No stat row.

Atlas: 5/7 split, gap 28–64px. Left: index header, group headings, ten 64px rows. Right: a sticky stage panel at `top: 76px`; the stage is the plot, the piece's headline, four band metrics, a target segment and one primary action.

Row anatomy: number, accent dot, brand + model, 88×28 sparkline, RMS, arrow. The active row gets a `paper-deep` background and a 2px inset accent rule. Whole row is a button.

Ficha: full-screen `<dialog>`. Bar 56px sticky with back, previous/next and close. Body 1.45/0.72 split: chart left in a panel, meta rail right. Meta is sticky at 76px. At ≤980px the meta drops below the chart; at ≤980px the stage is hidden and rows carry the sparkline. Breakpoints: 1100 (row density), 980 (stack), 640 (bar labels, chips, bands, protocol).

Protocol: one section head, four numbered steps in a 4/2/1 grid, then one wide example plot with a caption. The example is a real curve, not a drawing.

## Elevation & Depth

The system is flat. Depth comes from tonal panels (`paper-deep`/`night-panel`), 1px hairlines and one border radius step. No box-shadows, no glass, no gradients, no glow. The single exception is the dialog backdrop, which is the ink at 45% behind a full-screen surface.

## Shapes

Radii: 2px for plot dots and inset details, 3px for buttons and chips, 4px for segmented controls and the theme button, 6px for plot panels and the stage. Borders are always 1px. Circles are reserved for the accent dot, the data markers and the theme glyphs. Chips are rectangles, not pills.

## Components

**Row** — full-width button; 64px; grid `28 8 1fr 88 44 14`; hairline top; no radius. Hover/focus/active share the panel background and accent rule. The sparkline is decorative and `aria-hidden`; the accessible name is the piece.

**Stage** — tonal panel with the piece's eyebrow (accent dot + "Pieza 01 / 08 · In-ear"), title, brand, signature, plot, four band metrics, target segment and "Abrir ficha". Sticky only on desktop.

**Plot** — one shared SVG engine at three densities: 88×28 sparkline (auto Y, no axes), stage (~690×350), ficha (~780×360, up to 420). Axes: 20 Hz–20 kHz log, y −15…+12 dB (curve) or −12…+12 dB (deviation). Grid 10% ink; zero 28%; target dashed 52%. Ghost curves are the rest of the group at 30% muted, hidden in deviation mode.

**Segmented control** — 2px track, 1px border, active segment is ink on paper (or paper on ink in dark), 11px mono uppercase.

**Chip** — 3px rectangle, 1px hairline, 5px accent dot, 11px mono. Active: ink border and raised panel. Chips wrap; never truncate a piece name.

**Primary action** — "Abrir ficha": ink fill, paper text, 3px radius, 11px mono uppercase. Hover inverts to outline.

**Ficha meta** — eyebrow, 3rem title, brand, aka, signature, 0.93rem paragraph, 4-row facts table, three diverging band bars + RMS, source link. All numbers mono.

**Theme toggle** — 32px square, 1px hairline, moon in light / sun in dark. `aria-pressed` reflects dark mode.

## Do's and Don'ts

- **Do** keep the curve visible at every size; the sparkline is the row's identity.
- **Do** keep the target dashed and neutral; the comparator always carries its own accent.
- **Do** state the source, the rig and the target on the ficha.
- **Do** keep over-ear and in-ear targets separate; over-ear never appears in the in-ear comparator.
- **Don't** reintroduce watercolour washes, constellation linework, serif display faces or drifting blooms.
- **Don't** put an accent colour in body copy, especially yellow or orange on paper.
- **Don't** hide the measured curve behind a decorative plate, a card shadow or a gradient.
- **Don't** use colour to imply a deviation is good or bad.
- **Don't** drop functional text below 11px or numbers below 10.5px.
