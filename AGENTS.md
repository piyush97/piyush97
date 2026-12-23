# Agent Guide: piyush97/piyush97

This repository holds the live GitHub profile README (`github.com/piyush97`), its theme-baked SVG assets, and the CI checks that keep both consistent.

## Key References

- [DESIGN.md](DESIGN.md) — Evidence Ledger visual system, Two-Ink color tokens, typography, layout, and banned visuals.
- [PRODUCT.md](PRODUCT.md) — Audience, positioning, constraints, privacy commitments, and verified evidence.
- [docs/architecture.md](docs/architecture.md) — Asset generation pipeline, quickstart, architecture, and tradeoffs.

## Repository Invariants

- `README.md` is the live GitHub profile page, not a software-library README. Do not replace it with boilerplate sections or marketing copy.
- Never hand-edit `assets/*.svg`. Change tokens or templates in `scripts/generate-readme-assets.mjs` and re-run `node scripts/generate-readme-assets.mjs`.
- Keep `<!-- BLOG-POST-LIST:START -->` and `<!-- BLOG-POST-LIST:END -->` intact with populated blog links. `.github/workflows/blogpost.yml` runs nightly (`0 0 * * *`) and does not trigger on push.
- Never hand-edit the line between `<!-- NOW:START -->` and `<!-- NOW:END -->`. `scripts/update-now.mjs` rewrites it hourly through `.github/workflows/now.yml`.
- Never publish personal email addresses without explicit approval, and never invent metrics, testimonials, user stories, or client names.
- Keep `AGENTS.md` out of `.vale.ini` and `scripts/lint-docs.mjs` default targets because it enumerates banned words.

## Verification Commands

Run these checks before finishing any edit:

```bash
node scripts/generate-readme-assets.mjs --check
node scripts/lint-docs.mjs
vale README.md docs/   # optional, when Vale is installed locally
```

## Anti-Slop Rules

Follow [DESIGN.md](DESIGN.md) for every visual, layout, and copy change. The rules below are enforced by review and CI.

### UI & Asset Bans

- No purple/indigo dark gradients or decorative `<linearGradient>` / `<radialGradient>` fills.
- No glowing `box-shadow` borders or SVG glow / drop-shadow filters.
- No unnecessary `backdrop-blur` glassmorphism or translucent glass cards.
- No gradient text on headings.
- No centered heroes over 3-column icon-in-tinted-circle feature grids.
- No uniform rounded marketing cards.
- No decorative UI emojis in buttons, headings, navigation labels, or SVGs. Use clean monochrome SVGs only where they aid scanning.
- No buzzword marketing copy; state plainly what a panel, link, or asset does.

### README & Docs Bans

- No emoji-prefixed Markdown `#` headings (for example, Rocket/Tools/Sparkles prefixes).
- No more than 2 `shields.io` badges in any doc (prefer `0` on the profile `README.md`).
- No generic bold-lead feature lists.
- No boilerplate solo-repo sections (`Contributing`, `Roadmap`, `Acknowledgments`).
- No banned LLM filler words: `comprehensive`, `seamless`, `robust`, `cutting-edge`, `delve`, `leverage`, `empower`, `supercharge`, `revolutionize`, `elevate`, `game-changer`, `effortless`, `unlock`.
