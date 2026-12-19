# piyush97 Profile Repository

This repository generates theme-baked Two-Ink SVG assets and runs structural and anti-slop checks for the live GitHub profile at `github.com/piyush97`.

```text
$ node scripts/generate-readme-assets.mjs --check
Verified 8 SVG assets match scripts/generate-readme-assets.mjs.

$ node scripts/lint-docs.mjs
Verified 2 markdown file(s): 0 banned buzzwords, 0 emoji headings, <= 2 shields.io badges.
```

## Why it exists

GitHub strips custom CSS from profile READMEs and blocks `data:` image URIs, so layout and color cannot live in stylesheets. Single-file SVGs that rely on internal `@media (prefers-color-scheme)` rules break contrast whenever a visitor's GitHub theme differs from their OS preference. This repository generates explicit dark and light SVG pairs from a single Node.js script and enforces asset parity, RSS markers, and documentation rules in CI.

## Quickstart

This repository has zero `npm` dependencies and uses built-in Node.js modules only. Run these commands from a fresh clone:

```bash
git clone https://github.com/piyush97/piyush97.git
cd piyush97
node scripts/generate-readme-assets.mjs --check
node scripts/lint-docs.mjs
```

After editing color tokens or SVG templates in `scripts/generate-readme-assets.mjs`, regenerate the committed files before committing:

```bash
node scripts/generate-readme-assets.mjs
```

If [Vale](https://vale.sh/) is installed locally, run the matching rule pack directly:

```bash
vale README.md docs/
```

## Architecture and tradeoffs

The following components maintain and verify the profile README:

- `scripts/generate-readme-assets.mjs` holds the Two-Ink tokens from [DESIGN.md](../DESIGN.md) and writes four paired assets (`mark`, `cta`, `metrics`, `metrics-compact`) into `assets/` as `-dark.svg` and `-light.svg`.
- `README.md` embeds those assets via `raw.githubusercontent.com` inside `<picture>` tags with `prefers-color-scheme` and `max-width: 560px` media queries, and holds the `<!-- BLOG-POST-LIST:START -->` / `<!-- BLOG-POST-LIST:END -->` block.
- `.github/workflows/blogpost.yml` runs nightly (`0 0 * * *`) via `gautamkrishnar/blog-post-workflow` (SHA-pinned) to sync the latest three posts from `https://piyushmehta.com/rss.xml`.
- `.github/workflows/verify.yml` runs on pushes to `master` and on pull requests to check SVG parity (`--check`), verify `BLOG-POST-LIST` markers and referenced SVG paths, run `node scripts/lint-docs.mjs`, and execute `piyush97/agentgate` on PRs.
- `.vale.ini`, `styles/AntiSlop/Buzzwords.yml`, `styles/AntiSlop/NoEmojiHeadings.yml`, and `scripts/lint-docs.mjs` enforce banned-word, emoji-heading, and badge-cap rules on `README.md` and `docs/**/*.md` (excluding `AGENTS.md`, which enumerates the banned words as policy).

### Design decision

Each SVG ships as separate `-dark.svg` and `-light.svg` files selected by `<picture>` media queries instead of one SVG with an internal `@media` block. GitHub emits `<themed-picture>` and matches against the visitor's GitHub theme setting, avoiding unreadable text when the GitHub theme and OS theme disagree.

### Limitation

`README.md` points at `raw.githubusercontent.com/piyush97/piyush97/master/assets/*.svg`, so edits to `assets/*.svg` on a feature branch do not preview inside that branch's rendered `README.md` until merged to `master`. In addition, `.github/workflows/blogpost.yml` does not run on push, so any manual edit to `README.md` must carry forward populated blog links inside the `BLOG-POST-LIST` markers.
