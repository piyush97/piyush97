#!/usr/bin/env node
/**
 * Rewrites the NOW block in README.md: the most recently pushed public repo and
 * the latest blog post.
 *
 * Usage: node scripts/update-now.mjs
 * Env:   GITHUB_TOKEN (optional) raises the GitHub API rate limit.
 *
 * Writes only when the line changes. A GitHub failure exits non-zero and leaves
 * README.md alone; an unreachable feed keeps the post that is already there.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { get as httpsGet } from 'node:https';

const LOGIN = 'piyush97';
const REPOS_URL = `https://api.github.com/users/${LOGIN}/repos?per_page=100&sort=pushed`;
const FEED_URL = 'https://piyushmehta.com/rss.xml';
const README = new URL('../README.md', import.meta.url);
const START = '<!-- NOW:START -->';
const END = '<!-- NOW:END -->';
const POST_LABEL = ' Latest post: ';
const DAY_MS = 86_400_000;

// Pushing this block updates this repo's own pushed_at, so it would always win.
const EXCLUDED = new Set([LOGIN]);

// The linter rejects these in README.md; repo descriptions and post titles are not under its control.
const BANNED =
  /\b(comprehensive|seamless|robust|cutting-edge|delve|leverage|empower|supercharge|revolutionize|elevate|game-changer|effortless|unlock)\b/i;

async function get(url, headers = {}) {
  const response = await fetch(url, {
    headers: { 'User-Agent': `${LOGIN}-update-now`, ...headers },
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`${url} returned HTTP ${response.status}`);
  return response;
}

// Cloudflare answers fetch() from Actions runners with a bot challenge (HTTP 403) on the
// feed; a plain node:https request with the same User-Agent is let through.
function getFeed() {
  return new Promise((resolve, reject) => {
    const options = {
      headers: { 'User-Agent': `${LOGIN}-update-now`, Accept: 'application/rss+xml' },
      signal: AbortSignal.timeout(15_000),
    };
    httpsGet(FEED_URL, options, (response) => {
      if (response.statusCode !== 200) {
        response.resume();
        reject(new Error(`${FEED_URL} returned HTTP ${response.statusCode}`));
        return;
      }
      let body = '';
      response.setEncoding('utf8');
      response.on('data', (chunk) => (body += chunk));
      response.on('end', () => resolve(body));
      response.on('error', reject);
    }).on('error', reject);
  });
}

/** One line of literal text: no markup, comments, or links can come from the source. */
const plain = (value) =>
  value
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[\\`*_[\]<>|]/g, '\\$&');

function relativeDate(iso) {
  const startOfDay = (ms) => Math.floor(ms / DAY_MS);
  const days = Math.max(0, startOfDay(Date.now()) - startOfDay(Date.parse(iso)));
  if (days === 0) return 'today';
  if (days === 1) return 'yesterday';
  return `${days} days ago`;
}

function decodeXml(value) {
  const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
  return value
    .replace(/^\s*<!\[CDATA\[([\s\S]*)\]\]>\s*$/, '$1')
    .replace(/&(?:#(\d+)|#x([\da-f]+)|(amp|lt|gt|quot|apos));/gi, (_, dec, hex, name) =>
      name ? named[name.toLowerCase()] : String.fromCodePoint(dec ? Number(dec) : parseInt(hex, 16)),
    );
}

async function currentRepo() {
  const token = process.env.GITHUB_TOKEN;
  const response = await get(REPOS_URL, {
    Accept: 'application/vnd.github+json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  });
  const [repo] = (await response.json())
    // A fresh fork inherits upstream's pushed_at, which is not something being built here.
    .filter((r) => !r.fork && !r.archived && !r.private && !EXCLUDED.has(r.name))
    .sort((a, b) => Date.parse(b.pushed_at) - Date.parse(a.pushed_at));
  if (!repo) throw new Error('No eligible repository found');
  return repo;
}

async function latestPost() {
  const xml = await getFeed();
  const item = xml.match(/<item>([\s\S]*?)<\/item>/)?.[1];
  const title = item?.match(/<title>([\s\S]*?)<\/title>/)?.[1];
  const link = item?.match(/<link>([\s\S]*?)<\/link>/)?.[1];
  if (!title || !link) throw new Error('Feed has no usable item');
  const url = new URL(decodeXml(link).trim());
  if (url.origin !== new URL(FEED_URL).origin) throw new Error(`Unexpected post link: ${url}`);
  const text = decodeXml(title);
  return `[${BANNED.test(text) ? 'read it on the blog' : plain(text)}](${url.href})`;
}

const readme = readFileSync(README, 'utf8');
const from = readme.indexOf(START);
const to = readme.indexOf(END);
if (from === -1 || to < from) throw new Error('Missing or malformed NOW markers in README.md');
const current = readme.slice(from + START.length, to).trim();

const repo = await currentRepo();
const description = repo.description?.trim();
const summary = plain(
  description && !BANNED.test(description) ? description : 'no description yet',
).replace(/\.$/, '');

let post = current.split(POST_LABEL)[1] ?? '';
try {
  post = await latestPost();
} catch (error) {
  // ::warning:: surfaces this on the workflow run, which otherwise looks green.
  console.warn(`::warning::Keeping the current post: ${error.message}`);
}

const line =
  `> **Now:** building [${repo.name}](${repo.html_url}) — last pushed ${relativeDate(repo.pushed_at)}, ${summary}.` +
  (post ? `${POST_LABEL}${post}` : '');

if (line === current) {
  console.log('NOW block is already up to date.');
} else {
  writeFileSync(README, `${readme.slice(0, from)}${START}\n${line}\n${readme.slice(to)}`);
  console.log(`Updated NOW block: ${line}`);
}
