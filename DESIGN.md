---
name: piyush97 profile README
description: The Evidence Ledger, applied to a GitHub profile surface without CSS.
colors:
  ink-night: "#171a2f"
  surface-night: "#222640"
  paper-warm: "#f6f3ea"
  paper-surface: "#fffaf0"
  text-bright: "#f6f7ff"
  text-ink: "#121827"
  text-secondary: "#b4bad8"
  text-secondary-day: "#5a5f70"
  text-muted: "#8f96ba"
  text-muted-day: "#666c7d"
  border-night: "#343a5f"
  border-paper: "#ddd3c2"
  border-paper-card: "#9a8f7c"
  amber-signal: "#ffcc68"
  rust-signal: "#8d3d1f"
typography:
  display: { fontFamily: "Muli, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", fontSize: "26px", fontWeight: 800, letterSpacing: "-0.02em" }
  subtitle: { fontFamily: "Muli, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif", fontSize: "14px", fontWeight: 400 }
  label: { fontFamily: "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, monospace", fontSize: "12px", fontWeight: 700, letterSpacing: "0.08em" }
  meta: { fontFamily: "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, monospace", fontSize: "12px", fontWeight: 600 }
---

# Design system: piyush97 profile README

## Overview

Inherits **The Evidence Ledger** from [PiyushMehta.com](https://github.com/piyush97/PiyushMehta.com). GitHub strips CSS from profile READMEs and blocks `data:` image URIs, so colors, masthead typography, and hairline rules ship as committed, theme-baked SVGs in `assets/`. Edit `scripts/generate-readme-assets.mjs` and re-run it after token changes; CI enforces `node scripts/generate-readme-assets.mjs --check`.

## Colors & Two-Ink Rule

Dark and light share semantic roles while picking readable values per ground. Every asset ships as explicit `-dark.svg` and `-light.svg` pairs selected via `<picture>` `prefers-color-scheme` rather than internal SVG `@media` queries, preventing broken contrast when GitHub theme and OS theme differ.

| Token | Dark | Light | Role |
|---|---|---|---|
| `--ink` / `--surface` | `#171a2f` / `#222640` | `#f6f3ea` / `#fffaf0` | page ground / monogram tile fill |
| `--text` / `--secondary` | `#f6f7ff` / `#b4bad8` | `#121827` / `#5a5f70` | display name / role subtitle |
| `--muted` | `#8f96ba` | `#666c7d` | domain and location metadata (light `#666c7d` = 4.72:1 on paper, WCAG AA) |
| `--rule` / card border | `#343a5f` / `#343a5f` | `#ddd3c2` / `#9a8f7c` | 1px hairlines / monogram tile stroke |
| `--signal` / button ink | `#ffcc68` / `#171a2f` | `#8d3d1f` / `#fffaf0` | monogram and primary CTA only |

## Typography, Layout & Assets

- **Type (*Code Means Code*):** `Muli` carries the display name and role subtitle; monospace is reserved for the domain colophon and CTA label. Markdown uses `###` (`h3`) for sections to avoid GitHub's heavy `h2` underline.
- **Layout:** Strictly left-aligned, single-screen profile with no prose tables (tables crush at 390px) and no unverified claim/metric strips. `header-{dark,light}.svg` (`760x88`) swaps to `header-compact-{dark,light}.svg` (`460x92`) under `max-width: 560px`.
- **Assets:** `header-{dark,light}.svg` (`760x88`), `header-compact-{dark,light}.svg` (`460x92`), `cta-{dark,light}.svg` (`156x36`, `rx="6"`, 14x14 monochrome calendar icon), and `rule-{dark,light}.svg` (`760x8`, non-scaling 1px hairline).

## Anti-Slop & Platform Rules

- **Banned visuals:** gradients, glowing `box-shadow` or SVG glow/drop-shadow filters, `backdrop-blur` glassmorphism, gradient heading text, centered hero blocks, 3-column icon-in-circle feature grids, uniform marketing cards, decorative emojis, and off-palette third-party widgets (`Platane/snk`, WakaTime, `shields.io` badge walls).
- **Automation & privacy:** Keep `<!-- BLOG-POST-LIST:START -->` and `<!-- BLOG-POST-LIST:END -->` populated (`.github/workflows/blogpost.yml` runs nightly, not on push). Never publish personal email without approval. Links render in GitHub link blue (known platform constraint).
