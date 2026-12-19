#!/usr/bin/env node
/**
 * Deterministic Markdown anti-slop linter mirroring .vale.ini and styles/AntiSlop/.
 *
 * Targets CLI file arguments if supplied; otherwise checks README.md and all
 * *.md files recursively under docs/ (excluding AGENTS.md, which lists the
 * banned words as policy).
 *
 * Checks:
 *   1. AntiSlop.Buzzwords      — flags banned LLM filler words (case-insensitive).
 *   2. AntiSlop.NoEmojiHeadings — flags emoji characters inside Markdown # headings.
 *   3. AntiSlop.BadgeLimit     — caps shields.io badge occurrences at 2 per file.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const BANNED_BUZZWORDS = [
  'comprehensive',
  'seamless',
  'robust',
  'cutting-edge',
  'delve',
  'leverage',
  'empower',
  'supercharge',
  'revolutionize',
  'elevate',
  'game-changer',
  'effortless',
  'unlock',
];

const BUZZWORD_RE = new RegExp(`\\b(${BANNED_BUZZWORDS.join('|')})\\b`, 'gi');
const EMOJI_RE = /\p{Extended_Pictographic}|\uFE0F/gu;
const BADGE_RE = /shields\.io/gi;
const MAX_BADGES = 2;

function collectMarkdownFiles(dir) {
  const results = [];
  if (!existsSync(dir)) {
    return results;
  }
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    const st = statSync(fullPath);
    if (st.isDirectory()) {
      results.push(...collectMarkdownFiles(fullPath));
    } else if (st.isFile() && entry.endsWith('.md')) {
      results.push(fullPath);
    }
  }
  return results.sort();
}

function resolveTargets(args) {
  if (args.length > 0) {
    return args;
  }
  const targets = [];
  if (existsSync('README.md')) {
    targets.push('README.md');
  }
  targets.push(...collectMarkdownFiles('docs'));
  return targets;
}

function lintFile(filePath) {
  const errors = [];
  if (!existsSync(filePath)) {
    errors.push(`${filePath}: [AntiSlop.MissingFile] File not found.`);
    return errors;
  }

  const label = filePath.startsWith('/') ? filePath : relative('.', filePath) || filePath;
  const content = readFileSync(filePath, 'utf8');
  const lines = content.split(/\r?\n/);

  let activeFenceChar = null;
  let activeFenceLen = 0;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineNum = i + 1;

    // Check banned LLM filler words across all lines.
    for (const match of line.matchAll(BUZZWORD_RE)) {
      errors.push(
        `${label}:${lineNum}: [AntiSlop.Buzzwords] Avoid banned LLM filler word '${match[0]}'.`,
      );
    }

    // Track fenced code blocks so '#' comments in shell snippets are ignored as headings.
    const fenceMatch = line.match(/^\s*(`{3,}|~{3,})/);
    if (fenceMatch) {
      const ch = fenceMatch[1][0];
      const len = fenceMatch[1].length;
      if (activeFenceChar === null) {
        activeFenceChar = ch;
        activeFenceLen = len;
      } else if (ch === activeFenceChar && len >= activeFenceLen) {
        activeFenceChar = null;
        activeFenceLen = 0;
      }
      continue;
    }

    if (activeFenceChar === null && /^#{1,6}\s+/.test(line)) {
      const emojis = [...line.matchAll(EMOJI_RE)].map((m) => m[0]);
      if (emojis.length > 0) {
        errors.push(
          `${label}:${lineNum}: [AntiSlop.NoEmojiHeadings] Remove emoji '${emojis.join('')}' from Markdown heading.`,
        );
      }
    }
  }

  const badgeCount = [...content.matchAll(BADGE_RE)].length;
  if (badgeCount > MAX_BADGES) {
    errors.push(
      `${label}: [AntiSlop.BadgeLimit] Found ${badgeCount} shields.io badges (max ${MAX_BADGES}).`,
    );
  }

  return errors;
}

const targets = resolveTargets(process.argv.slice(2));
if (targets.length === 0) {
  console.error('No markdown target files found.');
  process.exit(1);
}

const allErrors = [];
for (const filePath of targets) {
  allErrors.push(...lintFile(filePath));
}

if (allErrors.length > 0) {
  for (const err of allErrors) {
    console.error(err);
  }
  process.exit(1);
}

console.log(
  `Verified ${targets.length} markdown file(s): 0 banned buzzwords, 0 emoji headings, <= ${MAX_BADGES} shields.io badges.`,
);
