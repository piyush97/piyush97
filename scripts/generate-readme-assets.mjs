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

const METRICS = [
  { value: '5+', label: 'years of', sub: 'professional work' },
  { value: '1,500+', label: 'developers', sub: 'mentored' },
  { value: '30%', label: 'workflow', sub: 'efficiency gain' },
  { value: '35%', label: 'vulnerabilities', sub: 'reduced' },
];

function renderMark(t) {
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64" role="img" aria-label="Piyush Mehta monogram">
  <rect x="1" y="1" width="62" height="62" rx="8" fill="${t.surface}" stroke="${t.cardBorder}" stroke-width="1"/>
  <text x="32" y="33" text-anchor="middle" dominant-baseline="central"
        font-family="${SANS}" font-size="24" font-weight="800" letter-spacing="0.02em"
        fill="${t.signal}">PM</text>
</svg>`.trim() + '\n';
}

function renderCta(t) {
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="156" height="36" viewBox="0 0 156 36" role="img" aria-label="Book a call">
  <rect x="0" y="0" width="156" height="36" rx="6" fill="${t.signal}"/>
  <svg x="16" y="11" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="${t.signalText}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <rect x="2" y="3" width="12" height="11" rx="1.5"/>
    <line x1="2" y1="6.5" x2="14" y2="6.5"/>
    <line x1="5.5" y1="1.5" x2="5.5" y2="4"/>
    <line x1="10.5" y1="1.5" x2="10.5" y2="4"/>
  </svg>
  <text x="40" y="22.5" font-family="${MONO}" font-size="12" font-weight="700" letter-spacing="0.08em" fill="${t.signalText}">BOOK A CALL</text>
</svg>`.trim() + '\n';
}

function renderMetricsWide(t) {
  const colW = 190;
  const railW = colW * METRICS.length;
  const aria = METRICS.map((m) => `${m.value} ${m.label} ${m.sub}`).join('; ');

  const cols = METRICS.map((m, i) => {
    const x = i * colW;
    const textX = x + (i === 0 ? 0 : 24);
    const sep = i === 0 ? '' : `<line class="r" x1="${x}" y1="18" x2="${x}" y2="88"/>\n  `;
    return `${sep}<text class="v" x="${textX}" y="46">${m.value}</text>
  <text class="l" x="${textX}" y="70">${m.label.toUpperCase()}</text>
  <text class="s" x="${textX}" y="86">${m.sub}</text>`;
  }).join('\n  ');

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${railW}" height="104" viewBox="0 0 ${railW} 104" role="img" aria-label="Outcomes: ${aria}">
  <style>
    .v{font-family:${SANS};font-size:34px;font-weight:800;fill:${t.signal}}
    .l{font-family:${MONO};font-size:11px;font-weight:700;letter-spacing:0.12em;fill:${t.text}}
    .s{font-family:${MONO};font-size:11px;font-weight:400;letter-spacing:0.02em;fill:${t.muted}}
    .r{stroke:${t.rule};stroke-width:1}
  </style>
  <line class="r" x1="0" y1="0.5" x2="${railW}" y2="0.5"/>
  ${cols}
  <line class="r" x1="0" y1="103.5" x2="${railW}" y2="103.5"/>
</svg>`.trim() + '\n';
}

function renderMetricsCompact(t) {
  const colW = 230;
  const width = colW * 2;
  const height = 208;
  const rows = [METRICS.slice(0, 2), METRICS.slice(2)];
  const aria = METRICS.map((m) => `${m.value} ${m.label} ${m.sub}`).join('; ');

  const cells = rows
    .map((pair, r) =>
      pair
        .map((m, c) => {
          const y = r * 104;
          const textX = c === 0 ? 20 : 250;
          const sep =
            c === 1
              ? `<line class="r" x1="${colW}" y1="${y + 18}" x2="${colW}" y2="${y + 88}"/>\n  `
              : '';
          return `${sep}<text class="v" x="${textX}" y="${y + 46}">${m.value}</text>
  <text class="l" x="${textX}" y="${y + 70}">${m.label.toUpperCase()}</text>
  <text class="s" x="${textX}" y="${y + 86}">${m.sub}</text>`;
        })
        .join('\n  '),
    )
    .join('\n  ');

  return `
<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Outcomes: ${aria}">
  <style>
    .v{font-family:${SANS};font-size:32px;font-weight:800;fill:${t.signal}}
    .l{font-family:${MONO};font-size:11px;font-weight:700;letter-spacing:0.12em;fill:${t.text}}
    .s{font-family:${MONO};font-size:11px;font-weight:400;letter-spacing:0.02em;fill:${t.muted}}
    .r{stroke:${t.rule};stroke-width:1}
  </style>
  <rect x="0.5" y="0.5" width="${width - 1}" height="${height - 1}" rx="8" fill="${t.surface}" stroke="${t.cardBorder}" stroke-width="1"/>
  <line class="r" x1="16" y1="104" x2="${width - 16}" y2="104"/>
  ${cells}
</svg>`.trim() + '\n';
}

function buildAssets() {
  const assets = new Map();
  for (const [scheme, tokens] of Object.entries(THEMES)) {
    assets.set(`mark-${scheme}.svg`, renderMark(tokens));
    assets.set(`cta-${scheme}.svg`, renderCta(tokens));
    assets.set(`metrics-${scheme}.svg`, renderMetricsWide(tokens));
    assets.set(`metrics-compact-${scheme}.svg`, renderMetricsCompact(tokens));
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
