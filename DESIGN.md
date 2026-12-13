---
name: HagiCode Cost
description: A live headcount console on a clean near-white canvas: one ink readout panel shows how many AI workers your setup equals, one emerald carries every action, and every other surface is a flat hairline-ruled band.
colors:
  ground: "oklch(0.985 0.006 160)"
  ground-deep: "oklch(0.955 0.02 158)"
  ground-dark: "oklch(0.16 0.014 160)"
  paper: "oklch(1 0 0)"
  ink: "oklch(0.21 0.03 160)"
  ink-dark: "oklch(0.95 0.012 160)"
  emerald: "oklch(0.5 0.125 160)"
  emerald-dark: "oklch(0.8 0.16 155)"
  mint: "oklch(0.84 0.16 154)"
  link: "oklch(0.46 0.12 160)"
  text-muted: "oklch(0.46 0.03 160)"
  rule: "oklch(0.21 0.03 160 / 0.14)"
  hairline: "oklch(0.21 0.03 160 / 0.12)"
  panel: "oklch(0.2 0.036 160)"
  panel-foreground: "oklch(0.96 0.03 155)"
  panel-dot: "oklch(0.84 0.16 154)"
  danger: "oklch(0.54 0.21 25)"
  warning: "oklch(0.78 0.16 83)"
typography:
  display:
    fontFamily: "Bricolage Grotesque, Inter Variable, PingFang SC, Hiragino Sans GB, Microsoft YaHei UI, Noto Sans SC, system-ui, sans-serif"
    fontSize: "clamp(2.5rem, 3.7vw, 3.5rem)"
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: "-0.03em"
  readout:
    fontFamily: "Bricolage Grotesque, Inter Variable, PingFang SC, Hiragino Sans GB, Microsoft YaHei UI, Noto Sans SC, system-ui, sans-serif"
    fontSize: "clamp(3rem, 6vw, 5rem)"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Bricolage Grotesque, Inter Variable, PingFang SC, Hiragino Sans GB, Microsoft YaHei UI, Noto Sans SC, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  body:
    fontFamily: "Inter Variable, Inter, PingFang SC, Hiragino Sans GB, Microsoft YaHei UI, Noto Sans SC, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.7
  caption:
    fontFamily: "Inter Variable, Inter, PingFang SC, Hiragino Sans GB, Microsoft YaHei UI, Noto Sans SC, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Geist Mono, JetBrains Mono, SFMono-Regular, Cascadia Code, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: "0.04em"
rounded:
  xs: "8px"
  sm: "12px"
  md: "14px"
  lg: "16px"
  xl: "20px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "40px"
  band: "80px"
components:
  button-primary:
    backgroundColor: "{colors.emerald}"
    textColor: "{colors.paper}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "40px"
  button-outline:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "0 16px"
    height: "40px"
  input-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.pill}"
    padding: "8px 20px"
    height: "56px"
  readout-panel:
    backgroundColor: "{colors.panel}"
    textColor: "{colors.panel-foreground}"
    rounded: "{rounded.xl}"
    padding: "28px"
  paper-block:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "20px"
---

# Design System: HagiCode Cost

## Overview

**Creative North Star: "The Live Headcount Console"**

The page is a quiet near-white canvas with a faint green cast. A visitor types their salary, model, productivity multiplier and daily token demand on the left, and a single ink panel on the right answers in real time: a big number of AI "workers" your setup equals, and a crowd of people glyphs that fills in as the number grows. That readout is the product. Everything else (the verdict explanation, the Hagicode boost sliders, cost and price tables) is a flat band on the canvas, separated by hairline rules, with the question on the left and the evidence on the right.

The page is deliberately not a stack of cards. Content sits directly on the canvas; only data blocks sit on a paper surface, and the readout is the one inverted (ink) object. Display type is Bricolage Grotesque, which gives the headings character; Inter carries the body, and Geist Mono carries measurement. The system must work in ten languages, including CJK, and in light and dark themes.

**Key Characteristics:**
- A neutral canvas (`--ground`), white paper, near-black green ink, and one emerald (`--primary`) for every action: default buttons, selected chips, slider fills, checkboxes and the focus ring. Vivid mint (`--panel-dot`) lives only on the readout and the showcase band.
- One inverted object: the readout panel is ink on the canvas in light mode, mint on a dark ground in dark mode.
- Flat everywhere: no shadows, no blur; depth comes from hairline rules and the paper/ground contrast.
- Two-column bands: heading and explanation sticky on the left (desktop), evidence on the right.
- The people-glyph isotype is the signature, built from a CSS mask so a fractional person fills partially.

## Colors

All values are OKLCH and the canonical source is `src/index.css`.

- **Canvas** (`--ground`, `oklch(0.985 0.006 160)`; dark `oklch(0.16 0.014 160)`): the page ground. `--ground-deep` is the subtle step for hovers and pressed chips.
- **Paper** (`--background`, `oklch(1 0 0)`; dark `oklch(0.21 0.02 160)`): data blocks, inputs and outline buttons. In dark mode surfaces step lighter than the canvas (canvas, paper, popover).
- **Ink** (`--foreground`, `oklch(0.21 0.03 160)`): all text.
- **Emerald** (`--primary`, `oklch(0.5 0.125 160)`; dark `oklch(0.8 0.16 155)`): the single action colour. Default buttons, selected chips, slider fills and checked controls, with `--primary-foreground` text (5.4:1 light, 10.8:1 dark). It is also the focus ring at 55% alpha. Text links use `--link` (`oklch(0.46 0.12 160)`).
- **Readout Ink** (`--panel` and its `--panel-*` family): background, foreground, dot, dim, muted and rule colors for the readout and the showcase band. This is where vivid mint (`oklch(0.84 0.16 154)`) lives.
- **Rule** (`--rule`, ink at 14%): band dividers and the hairline grids. `--border` (ink at 12%) is decoration-level; `--input` (`oklch(0.62 0.02 160)`, 3.6:1 on paper) is the control outline.
- **Status:** `--destructive` coral, `amber-600` warning, `emerald-700` safe. They appear only when a result or an invalid field says so; they are border and tint, never a large fill.

### Named Rules
**The One Inverted Object Rule.** Exactly one surface is inverted against the page: the readout panel (and the dark showcase band beneath the calculator). Do not add more dark or mint panels.

**The Verdict-Only Rule.** Red and amber mean a result or an error. They are never decoration.

**The Tinted Neutral Rule.** Neutrals carry a faint green cast (hue 158 to 160, chroma 0.03 or less on the canvas). No pure gray or unrelated hue.

## Typography

**Display Font:** Bricolage Grotesque (variable, self-hosted in `src/assets/fonts`, with Inter then CJK fallbacks PingFang SC, Hiragino Sans GB, Microsoft YaHei UI, Noto Sans SC)
**Body Font:** Inter Variable with the same CJK fallbacks
**Label/Data Font:** Geist Mono (with JetBrains Mono, SFMono-Regular, Cascadia Code)

### Hierarchy
- **Display** (700, `clamp(2.5rem, 3.7vw, 3.5rem)`, line-height 1.04, tracking -0.03em, `text-wrap: balance`): the page title and the band titles. Never above 6rem.
- **Readout** (700, `clamp(3rem, 6vw, 5rem)`, tabular numerals): the headline number in the readout panel.
- **Headline** (700, 1.25rem): form questions and block titles, via `.display-type`.
- **Body** (400, 1rem, line-height 1.7): explanations, capped near 48rem.
- **Caption** (400, 0.875rem): hints and footnotes. Formulas and long notes use 0.75rem at minimum; nothing is smaller than 12px.
- **Label / data** (Geist Mono, 500, 0.75rem, light tracking): tick labels, ledger values, chips. Labels are sentence-case, not a uppercase kicker above a heading.

### Named Rules
**The Tight-But-Not-Crushed Rule.** Display tracking never goes below -0.04em; body is never tracked.

**The CJK Fallback Rule.** Every role keeps the CJK fallbacks because zh-CN is the default locale. Test zh-CN and a long locale (de-DE, ru-RU).

**The Tabular Rule.** Numbers that change (readout, ledger, slider values) use tabular numerals.

## Layout

A centered container, `max-w-[88rem]`, with `px-10` on desktop. The first viewport is a two-column grid (`5fr` form, `6fr` readout) so the title, the whole form and the readout are visible together at 1440x900. The readout column is sticky (`lg:sticky lg:top-24`). Below it the result bands repeat the same left-question / right-evidence rhythm, each separated by a `--rule` hairline with `pt-20` between bands. The left column of the verdict and boost bands is sticky on desktop.

On mobile everything stacks, and a fixed `ReadoutDock` pill appears whenever the readout is scrolled out of view, so the live number is never lost. Long formulas wrap rather than overflow in all ten locales.

### Named Rules
**The Reading-Width Rule.** Prose never runs wider than about 48rem.

**The Question-Left Rule.** In every band, the heading and the one-line meaning sit on the left; the numbers, controls and tables sit on the right.

## Elevation & Depth

Flat. There are no shadows and no blur anywhere. Separation is: hairline rules between bands, `.paper` blocks (paper fill with a 1px `--border`) on the canvas, and the inverted readout. Elevation is declared once, through border; never border plus shadow.

### Named Rules
**The No-Shadow Rule.** If a surface needs to feel raised, give it paper or ink, not a shadow.

## Shapes

Content blocks use 16px (`--radius`), the readout 20px, the showcase hairline cells 8px. Anything pressed or typed into (buttons, inputs, chips, selects, the language selector) is a pill (999px). Borders are 1px.

### Named Rules
**The Pill-For-Action Rule.** Controls are pills; content holders are 8 to 20px rounded rectangles. Do not mix square corners into either group.

## Components

### Readout panel (signature)
`AssessmentReadout`. Label and tone chip on top; the headline number tweened over about 520ms; the people-glyph crowd; the verdict sentence; a three-row dotted-leader ledger (annual AI cost, share of salary, cost effectiveness); a share button. The crowd is up to 24 glyphs sized by count, the first glyph is "you", and the last glyph fills fractionally through a CSS mask and a registered `--fill` property. Beyond 24 a `+N` chip appears. New glyphs animate in once; `prefers-reduced-motion` snaps instead of tweening.

### Readout dock
A fixed pill on mobile (`lg:hidden`) that mirrors the live number and scrolls back to the readout. It appears only while the readout is off-screen (IntersectionObserver).

### Buttons
Pill, 0.94rem, weight 500. **Default:** emerald fill, white text, hover at 90%. **Outline:** paper fill, 1px border. **Link:** `--link` text, underline on hover. No shadows. Focus is a 3px emerald ring.

### Chips and segmented controls
Currency is a segmented radio group; salary presets are pill chips (selected = emerald fill). Hit targets are at least 44px.

### Inputs and selects
Pill, 56px high (`h-14`), 20px horizontal padding, paper fill, `--input` border. Error uses a coral border and a coral 20% ring.

### Bands
`.band` sections: a top `--rule` hairline, two columns on desktop, scroll-revealed with `animation-timeline: view()` where supported (static elsewhere and under reduced motion). Collapsible details use a rotating "+" trigger over a hairline grid.

### Showcase band
The Hagicode capabilities section is a flat dark ink band (`CostFeatureShowcase.module.css`) with mint accents and hairline frames, unchanged by the canvas palette. It is the page's closing contrast before the footer and shares the readout's ink.

## Motion

One authored moment: the readout. The number tweens and the crowd fills. The scroll reveal on bands is a quiet supporting fade, and the marquee in the showcase gallery pauses under reduced motion. Nothing else animates.

## Do's and Don'ts

### Do:
- **Do** use the tokens in `src/index.css` (`bg-ground`, `bg-background`, `text-foreground`, `--panel-*`) rather than literal colors, so light and dark stay in sync.
- **Do** keep text on the field at `--foreground` or `--muted-foreground`; use `--link` for links.
- **Do** put the question on the left and the evidence on the right in every band.
- **Do** keep the initial React render deterministic (default locale, light theme, default values) and go through hagi18n for all copy.
- **Do** keep a visible emerald focus ring on every interactive control.
- **Do** honor `prefers-reduced-motion`.

### Don't:
- **Don't** use shadows, glass, gradient text, side-stripe borders or decorative blur.
- **Don't** wrap bands in cards or nest cards; sections sit directly on the canvas.
- **Don't** add a second inverted panel or a second chromatic accent.
- **Don't** put a mono uppercase kicker above a heading, or number the sections.
- **Don't** use red or amber as ornament.
- **Don't** set Geist Mono on paragraphs.
- **Don't** reintroduce the removed utilities (`glass-panel`, `surface-outline`, `mint-chip`, `mint-card`, `hero-orb`, `editorial-grid`, `mint-divider`).
