#!/usr/bin/env node
/**
 * Generates explicit theme-baked Two-Ink SVG assets for the profile README.
 *
 * GitHub strips CSS from README markdown and blocks data: URIs in images, so
 * colour and rules live in committed SVGs served via raw.githubusercontent.com.
 * Rather than relying on an internal @media (prefers-color-scheme) block inside
 * each SVG—which breaks when a visitor's GitHub theme differs from their OS
 * preference—this script emits separate `-dark.svg` and `-light.svg` variants
 * selected by GitHub's `<picture>` (`<themed-picture>`) media queries.
 *
 * Run with `--check` in CI to verify committed `assets/*.svg` match this file.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'assets');
const CHECK_ONLY = process.argv.includes('--check');

/** Evidence Ledger Two-Ink tokens, inherited from piyushmehta.com DESIGN.md. */
const THEMES = {
  dark: {
    ink: '#171a2f',
    surface: '#222640',
    text: '#f6f7ff',
    secondary: '#b4bad8',
    muted: '#8f96ba',
    rule: '#343a5f',
    cardBorder: '#343a5f',
    signal: '#ffcc68',
    signalText: '#171a2f',
  },
  light: {
    ink: '#f6f3ea',
    surface: '#fffaf0',
    text: '#121827',
    secondary: '#5a5f70',
    muted: '#666c7d',
    rule: '#ddd3c2',
    cardBorder: '#9a8f7c',
    signal: '#8d3d1f',
    signalText: '#fffaf0',
  },
};

const MONO =
  "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";
const SANS =
  "'Muli', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

function renderHeader(t) {
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="760" height="88" viewBox="0 0 760 88" role="img" aria-label="Piyush Mehta — Senior Software Engineer, Toronto, Canada">
  <rect x="0.5" y="4.5" width="56" height="56" rx="8" fill="${t.surface}" stroke="${t.cardBorder}" stroke-width="1"/>
  <text x="28.5" y="33" text-anchor="middle" dominant-baseline="central" font-family="${SANS}" font-size="22" font-weight="800" letter-spacing="0.02em" fill="${t.signal}">PM</text>
  <text x="76" y="30" font-family="${SANS}" font-size="26" font-weight="800" letter-spacing="-0.02em" fill="${t.text}">Piyush Mehta</text>
  <text x="76" y="52" font-family="${SANS}" font-size="14" font-weight="400" fill="${t.secondary}">Senior Software Engineer · Toronto, Canada</text>
  <text x="760" y="52" text-anchor="end" font-family="${MONO}" font-size="12" font-weight="600" fill="${t.muted}">piyushmehta.com</text>
  <line x1="0" y1="87.5" x2="760" y2="87.5" stroke="${t.rule}" stroke-width="1"/>
</svg>`.trim() + '\n';
}

function renderHeaderCompact(t) {
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="460" height="92" viewBox="0 0 460 92" role="img" aria-label="Piyush Mehta — Senior Software Engineer, Toronto, Canada">
  <rect x="0.5" y="10.5" width="52" height="52" rx="8" fill="${t.surface}" stroke="${t.cardBorder}" stroke-width="1"/>
  <text x="26.5" y="37" text-anchor="middle" dominant-baseline="central" font-family="${SANS}" font-size="20" font-weight="800" letter-spacing="0.02em" fill="${t.signal}">PM</text>
  <text x="68" y="31" font-family="${SANS}" font-size="24" font-weight="800" letter-spacing="-0.02em" fill="${t.text}">Piyush Mehta</text>
  <text x="68" y="52" font-family="${SANS}" font-size="14" font-weight="400" fill="${t.secondary}">Senior Software Engineer</text>
  <text x="68" y="70" font-family="${SANS}" font-size="13" font-weight="400" fill="${t.muted}">Toronto, Canada</text>
  <line x1="0" y1="91.5" x2="460" y2="91.5" stroke="${t.rule}" stroke-width="1"/>
</svg>`.trim() + '\n';
}

function renderCta(t) {
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="156" height="36" viewBox="0 0 156 36" role="img" aria-label="Book a call">
  <rect x="0" y="0" width="156" height="36" rx="6" fill="${t.signal}"/>
  <g transform="translate(17, 11)" fill="none" stroke="${t.signalText}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="1.5" y="2.5" width="11" height="10" rx="1.5"/>
    <line x1="1.5" y1="6" x2="12.5" y2="6"/>
    <line x1="4.5" y1="1" x2="4.5" y2="3.5"/>
    <line x1="9.5" y1="1" x2="9.5" y2="3.5"/>
  </g>
  <text x="40" y="18.5" dominant-baseline="central" font-family="${MONO}" font-size="12" font-weight="700" letter-spacing="0.08em" fill="${t.signalText}">BOOK A CALL</text>
</svg>`.trim() + '\n';
}

function renderRule(t) {
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="760" height="8" viewBox="0 0 760 8" role="presentation" aria-hidden="true">
  <line x1="0" y1="4" x2="760" y2="4" stroke="${t.rule}" stroke-width="1" vector-effect="non-scaling-stroke"/>
</svg>`.trim() + '\n';
}

function buildAssets() {
  const assets = new Map();
  for (const [scheme, tokens] of Object.entries(THEMES)) {
    assets.set(`header-${scheme}.svg`, renderHeader(tokens));
    assets.set(`header-compact-${scheme}.svg`, renderHeaderCompact(tokens));
    assets.set(`cta-${scheme}.svg`, renderCta(tokens));
    assets.set(`rule-${scheme}.svg`, renderRule(tokens));
  }
  return assets;
}

const expected = buildAssets();

if (CHECK_ONLY) {
  let ok = true;
  if (!existsSync(OUT)) {
    console.error(`Missing assets directory: ${OUT}`);
    process.exit(1);
  }

  for (const [name, content] of expected) {
    const filePath = join(OUT, name);
    if (!existsSync(filePath)) {
      console.error(`Missing asset: assets/${name}`);
      ok = false;
      continue;
    }
    const actual = readFileSync(filePath, 'utf8');
    if (actual !== content) {
      console.error(`Stale asset (re-run scripts/generate-readme-assets.mjs): assets/${name}`);
      ok = false;
    }
  }

  for (const entry of readdirSync(OUT)) {
    if (entry.endsWith('.svg') && !expected.has(entry)) {
      console.error(`Unexpected SVG in assets/: assets/${entry}`);
      ok = false;
    }
  }

  if (!ok) {
    process.exit(1);
  }
  console.log(`Verified ${expected.size} SVG assets match scripts/generate-readme-assets.mjs.`);
} else {
  mkdirSync(OUT, { recursive: true });
  for (const [name, content] of expected) {
    writeFileSync(join(OUT, name), content);
    console.log(`  assets/${name}`);
  }
  console.log('done');
}
