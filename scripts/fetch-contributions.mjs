#!/usr/bin/env node
/**
 * Fetches the last 27 weeks of contribution counts from GitHub's GraphQL API
 * and writes assets/contributions.json in week/day order.
 *
 * Run weekly (or before regenerating assets):
 *   GH_TOKEN=$(gh auth token) node scripts/fetch-contributions.mjs
 *   node scripts/generate-readme-assets.mjs
 *
 * The snake and typing SVGs are rendered from this file by
 * generate-readme-assets.mjs — no third-party widget, no invented counts.
 * If GitHub is unreachable the existing file is left untouched.
 */
import { writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'contributions.json');
const TOKEN = process.env.GH_TOKEN || process.env.GITHUB_TOKEN;
if (!TOKEN) {
  console.error('GH_TOKEN (or GITHUB_TOKEN) is required. Try: GH_TOKEN=$(gh auth token) node scripts/fetch-contributions.mjs');
  process.exit(1);
}

const to = new Date();
const from = new Date(to.getTime() - 27 * 7 * 24 * 3600 * 1000);
const iso = (d) => d.toISOString().replace(/\.\d+Z$/, 'Z');

const query = `
  query($login: String!, $from: DateTime!, $to: DateTime!) {
    user(login: $login) {
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { date contributionCount } }
        }
      }
    }
  }`;

const res = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json', 'User-Agent': 'piyush97-profile-generator' },
  body: JSON.stringify({ query, variables: { login: 'piyush97', from: iso(from), to: iso(to) } }),
});
if (!res.ok) throw new Error(`GitHub GraphQL ${res.status}: ${await res.text()}`);
const payload = await res.json();
const cal = payload?.data?.user?.contributionsCollection?.contributionCalendar;
if (!cal?.weeks?.length) throw new Error(`Unexpected GraphQL shape: ${JSON.stringify(payload).slice(0, 200)}`);

const weeks = cal.weeks.map((w) => w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount })));
writeFileSync(OUT, JSON.stringify({ fetchedAt: iso(to), totalContributions: cal.totalContributions, weeks }, null, 2) + '\n');
console.log(`Wrote ${weeks.length} weeks (${weeks.flat().length} days, ${cal.totalContributions} contributions) to assets/contributions.json`);
