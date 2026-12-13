#!/usr/bin/env node
/**
 * Checks scripts/website-url-map.yaml against a finished build (Phase 8, D8.1c).
 * Usage: node scripts/check-website-url-map.js [--strict] [--verbose] [build-dir]
 *
 * - live: the `docs` path must be a page in the build.
 * - moves: before the move the old path must be a page; after it the `docs` path must be.
 * - new: pending until the page exists.
 * --strict (launch, D8.5): every moves/new entry must be done, and each old path of a
 * move must still answer (as a redirect page).
 */
const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const args = process.argv.slice(2);
const strict = args.includes('--strict');
const verbose = args.includes('--verbose');
const buildDir = path.resolve(args.find((a) => !a.startsWith('--')) || 'build');
const map = yaml.load(fs.readFileSync(path.join(__dirname, 'website-url-map.yaml'), 'utf8'));

function page(p) {
  const clean = p.replace(/^\/+|\/+$/g, '');
  const candidates = clean
    ? [path.join(buildDir, clean, 'index.html'), path.join(buildDir, `${clean}.html`)]
    : [path.join(buildDir, 'index.html')];
  return candidates.some((f) => fs.existsSync(f));
}

if (!fs.existsSync(buildDir)) {
  console.error(`No build at ${buildDir}. Run the build first.`);
  process.exit(2);
}

const errors = [];
const pending = [];
const pendingMoves = [];
for (const l of map.links) {
  if (l.status === 'stays-on-github') continue;
  if (l.status === 'live') {
    if (!page(l.docs)) errors.push(`live page missing: ${l.docs} (website: ${l.website})`);
  } else if (l.status === 'moves' || l.status === 'new') {
    if (!page(l.docs)) pending.push(`${l.status}: ${l.docs} (website: ${l.website})`);
  } else {
    errors.push(`unknown status "${l.status}" for ${l.website}`);
  }
}
for (const m of map.moves) {
  const moved = page(m.to);
  if (!moved && !page(m.from)) errors.push(`page missing before its move: ${m.from}`);
  if (!moved) pendingMoves.push(`move: ${m.from} -> ${m.to}`);
  if (moved && strict && !page(m.from)) errors.push(`old path does not redirect: ${m.from}`);
}

const links = map.links.length;
console.log(`Website URL map: ${links} website URLs, ${map.moves.length} moves, build ${buildDir}`);
if (pending.length) {
  console.log(`${pending.length} website URLs pending (done in D8.2/D8.3):`);
  for (const p of pending) console.log(`  - ${p}`);
}
if (pendingMoves.length) {
  console.log(`${pendingMoves.length} /learn/edgelet/ moves pending (--verbose lists them)`);
  if (verbose) for (const p of pendingMoves) console.log(`  - ${p}`);
}
const open = pending.length + pendingMoves.length;
if (strict && open) errors.push(`${open} entries still pending (--strict)`);
if (errors.length) {
  console.error(`${errors.length} error(s):`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}
console.log('OK');
