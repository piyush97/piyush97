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

/** Real contribution counts from scripts/fetch-contributions.mjs. */
function loadContributions() {
  const path = join(OUT, 'contributions.json');
  if (!existsSync(path)) {
    console.error('Missing assets/contributions.json — run: GH_TOKEN=$(gh auth token) node scripts/fetch-contributions.mjs');
    process.exit(1);
  }
  return JSON.parse(readFileSync(path, 'utf8'));
}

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

function renderCompete(t) {
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="760" height="72" viewBox="0 0 760 72" role="img" aria-label="Think you out-build me? Try GitCompete — formula is public">
  <rect x="0.5" y="0.5" width="759" height="71" rx="8" fill="${t.surface}" stroke="${t.cardBorder}" stroke-width="1"/>
  <text x="20" y="32" font-family="${SANS}" font-size="18" font-weight="800" letter-spacing="-0.01em" fill="${t.text}">Think you out-build me?</text>
  <text x="20" y="53" font-family="${MONO}" font-size="13" font-weight="600" fill="${t.secondary}"><tspan fill="${t.signal}">GitCompete</tspan> — formula is public</text>
  <rect x="644" y="18" width="96" height="36" rx="6" fill="${t.signal}"/>
  <text x="692" y="36.5" text-anchor="middle" dominant-baseline="central" font-family="${MONO}" font-size="12" font-weight="700" letter-spacing="0.08em" fill="${t.signalText}">TRY IT</text>
</svg>`.trim() + '\n';
}

function renderRule(t) {
  return `
<svg xmlns="http://www.w3.org/2000/svg" width="760" height="8" viewBox="0 0 760 8" role="presentation" aria-hidden="true">
  <line x1="0" y1="4" x2="760" y2="4" stroke="${t.rule}" stroke-width="1" vector-effect="non-scaling-stroke"/>
</svg>`.trim() + '\n';
}

// --- Easter eggs: Two-Ink snake + typing line, from real data, no widgets ---

const TYPING_LINES = [
  'Senior Software Engineer — Toronto',
  'Building production LLM systems: RAG, MCP, agentic workflows',
  'Talk to my work, not my bio.',
  'Open to senior engineering roles and AI-workflow consulting',
];

function renderTyping(t) {
  // Each line owns one 4s slot of the cycle: 0.3s in, hold, 0.3s out, then blank.
  const SLOT = 4, FADE = 0.3;
  const cycle = TYPING_LINES.length * SLOT;
  const keyTimes = [0, FADE, SLOT - FADE, SLOT, cycle].map((s) => +(s / cycle).toFixed(5)).join(';');
  const lines = TYPING_LINES.map((line, i) => `
  <text x="22" y="23" font-family="${MONO}" font-size="13" font-weight="600" fill="${t.secondary}" opacity="0">${line.replace(/&/g, '&amp;')}<animate attributeName="opacity" values="0;1;1;0;0" keyTimes="${keyTimes}" dur="${cycle}s" begin="${i * SLOT}s" repeatCount="indefinite" /></text>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="760" height="36" viewBox="0 0 760 36" role="img" aria-label="${TYPING_LINES.join(' | ')}">
  <rect x="8" y="10" width="8" height="16" fill="${t.signal}"><animate attributeName="opacity" values="1;0;1" dur="1s" repeatCount="indefinite" /></rect>${lines}
</svg>`.trim() + '\n';
}

function renderSnake(t, data) {
  const CELL = 14, GAP = 3, PAD = 8;
  const weeks = data.weeks.filter((w) => w.length);
  const rows = 7; // Sunday to Saturday, as on the GitHub calendar
  const width = PAD * 2 + weeks.length * (CELL + GAP) - GAP;
  const height = PAD * 2 + rows * (CELL + GAP) - GAP + 24; // caption room
  const bucket = (n) => n === 0 ? t.rule : n < 5 ? t.muted : n < 15 ? t.secondary : t.signal;
  const cells = [], slots = [];
  weeks.forEach((week, x) => {
    // Partial first/last weeks sit on their real weekday rows, not packed to the top.
    const byRow = new Map(week.map((day) => [new Date(`${day.date}T00:00:00Z`).getUTCDay(), day]));
    for (let step = 0; step < rows; step++) {
      // Serpentine: even weeks top→bottom, odd weeks bottom→top.
      const row = x % 2 === 0 ? step : rows - 1 - step;
      const day = byRow.get(row);
      const cx = PAD + x * (CELL + GAP) + CELL / 2;
      const cy = PAD + row * (CELL + GAP) + CELL / 2;
      slots.push({ day, point: `${cx.toFixed(1)},${cy.toFixed(1)}` });
      if (day) cells.push(`  <rect x="${(cx - CELL / 2).toFixed(1)}" y="${(cy - CELL / 2).toFixed(1)}" width="${CELL}" height="${CELL}" rx="3" fill="${bucket(day.count)}" fill-opacity="${day.count === 0 ? '0.35' : '1'}"/>`);
    }
  });
  // Run from the first real day to the last. Dateless slots in between stay on
  // the path so every step is one cell, never a diagonal.
  const route = slots.slice(slots.findIndex((s) => s.day), slots.findLastIndex((s) => s.day) + 1);
  const path = route.map((s, i) => `${i ? 'L' : 'M'}${s.point}`);
  // Head + trailing segments follow the same path. Positive begins make the
  // body lag the head; each lag is sized from the radii so neighbours overlap
  // slightly and read as one snake. Segments stay hidden until their delayed
  // start, otherwise they would sit at the SVG origin.
  const DUR = 36, OVERLAP = 0.85;
  const radii = [5, 4.5, 4, 3.5, 3, 2.5, 2];
  const pxPerSecond = ((route.length - 1) * (CELL + GAP)) / DUR;
  let lagPx = 0;
  const segments = radii.map((r, i) => {
    if (i) lagPx += (radii[i - 1] + r) * OVERLAP;
    const begin = `${+(lagPx / pxPerSecond).toFixed(3)}s`;
    return `
  <circle r="${r}" fill="${i === 0 ? t.signal : t.text}" fill-opacity="${i === 0 ? '1' : '0.85'}" opacity="0"><set attributeName="opacity" to="1" begin="${begin}" /><animateMotion dur="${DUR}s" begin="${begin}" repeatCount="indefinite" path="${path.join(' ')}" /></circle>`;
  }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="Contribution snake: ${data.totalContributions} contributions in the last ${weeks.length} weeks, from real GitHub data">
${cells.join('\n')}${segments}
  <text x="${PAD}" y="${height - 8}" font-family="${MONO}" font-size="11" fill="${t.muted}">snake eats real contributions — ${data.totalContributions} in ${weeks.length} weeks · refreshed weekly</text>
</svg>`.trim() + '\n';
}

function buildAssets() {
  const contributions = loadContributions();
  const assets = new Map();
  for (const [scheme, tokens] of Object.entries(THEMES)) {
    assets.set(`header-${scheme}.svg`, renderHeader(tokens));
    assets.set(`header-compact-${scheme}.svg`, renderHeaderCompact(tokens));
    assets.set(`cta-${scheme}.svg`, renderCta(tokens));
    assets.set(`compete-${scheme}.svg`, renderCompete(tokens));
    assets.set(`rule-${scheme}.svg`, renderRule(tokens));
    assets.set(`typing-${scheme}.svg`, renderTyping(tokens));
    assets.set(`snake-${scheme}.svg`, renderSnake(tokens, contributions));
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
