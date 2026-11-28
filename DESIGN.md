# DESIGN.md — "El jardín de las curvas"

## World

GRIS is the reference: a pale, painted world where color arrives in washes. The page is a sheet of cream paper on which each monitor is a small painted plate, and the data is drawn in ink over the wash. Nothing is glossy, nothing is dark, nothing is a dashboard.

The interface recedes; the objects and their curves lead. Quiet by default, one authored movement when a piece opens.

## Palette (all on paper `#f4ece3`)

| Token | Hex | Use |
|---|---|---|
| paper | `#f4ece3` | page, plates' background |
| paper-deep | `#ece1d5` | alternating wash, chart field |
| ink | `#332f3a` | headings, body, axes |
| ink-soft | `#5f5865` | secondary copy (≥5:1 on paper) |
| rose | `#c98e94` | primary wash, measured curve |
| clay | `#a9625c` | accent text on paper (≥4.5:1) |
| teal | `#6f948d` | secondary wash |
| lavender | `#9a8dbb` | tertiary wash |
| gold | `#b28b4e` | small highlights, comparison curve |

Curves may use rose/teal/lavender/gold per piece; they are 2px strokes on paper, never glow.

## Type

- Display: **Cormorant Garamond** 300/400 (self-hosted woff2). Tight, large, letter-spaced -0.02em.
- Text: **Karla** 400/500 (self-hosted woff2). 17px/1.65, measure 62–70ch.
- Numerals in the chart use Karla with `font-variant-numeric: tabular-nums`.

## Composition

1. **Hero** — cream field, three large watercolor blooms (layered radial gradients, blurred, drifting over 40s), a fine constellation linework, H1 in two lines, one paragraph, one quiet link to the method. No eyebrow, no stats row.
2. **Galería** — editorial asymmetric grid: two wide plates, then a rhythm of tall/standard pieces; generous gutters. Each plate: illustration in a soft painted frame, number in small caps, name in serif, signature in soft ink. Hover: the wash behind the object deepens and the plate lifts 2px.
3. **Sala (detalle)** — full-screen `<dialog>` in paper-deep. Chart on the left (55%), prose on the right. Target selector as two text buttons with an underline, not pills. Comparison as a single select. Chart draws itself once (stroke-dashoffset, 900ms, ease-out) — the one authored moment. Method footnote at the bottom of the dialog.
4. **Método** — one editorial column below the gallery: normalization at 1 kHz, 1/12-octave smoothing, sources, rigs, illustration credit.

## Mechanics

- 20 Hz–20 kHz log axis; −15…+15 dB; 0 dB line stronger; grid in `paper-deep` strokes.
- Target dashed 4 4; measured solid 2px.
- Focus ring: 2px `clay` offset 3px. Selection: rose at 30%. Scrollbar: thin, paper-deep thumb.
- `prefers-reduced-motion`: blooms still, no draw animation, dialog fades only.
- Breakpoints: 1100 / 820 / 560. Single column ≤820; chart stacks above prose.
