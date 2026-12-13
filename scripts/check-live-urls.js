#!/usr/bin/env node
/**
 * Checks that every URL of the live docs site before Phase 8 still answers (Phase 8.5).
 * Usage: node scripts/check-live-urls.js [--with-archive] [build-dir]
 *
 * For each path in scripts/live-urls.txt, and the same path under /iofog/ (with potctl
 * pages named iofogctl) and under /v3.9.0/, /v3.9.1/, /v3.9.2/, it follows what GitHub Pages
 * and the browser would do: a page answers; a redirect page (meta refresh) is followed; a
 * missing file falls to 404.html, whose head script applies scripts/legacy-path-rewrite.js.
 * It fails on any path that ends nowhere. Lines marked "archive" are served by the frozen
 * v3.8.0-and-older archive (D8.1b), which only the deploy copies into build/: they are
 * checked with --with-archive (deploy, after the copy) and skipped otherwise (CI).
 */
const fs = require('fs');
const path = require('path');
const { legacyPathRewrite } = require('./legacy-path-rewrite.js');

const args = process.argv.slice(2);
const withArchive = args.includes('--with-archive');
const buildDir = path.resolve(args.find((a) => !a.startsWith('--')) || 'build');
if (!fs.existsSync(buildDir)) {
  console.error(`No build at ${buildDir}. Run the build first.`);
  process.exit(2);
}
const live = fs
  .readFileSync(path.join(__dirname, 'live-urls.txt'), 'utf8')
  .split('\n')
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith('#'))
  .map((l) => ({ path: l.split(/\s+/)[0], archive: /\sarchive$/.test(l) }));

function lookup(p) {
  const rel = p.replace(/^\/+|\/+$/g, '');
  const candidates = rel ? [`${rel}/index.html`, `${rel}.html`, rel] : ['index.html'];
  for (const c of candidates) {
    const f = path.join(buildDir, c);
    if (fs.existsSync(f) && fs.statSync(f).isFile()) {
      const m = fs.readFileSync(f, 'utf8').slice(0, 1000).match(/http-equiv="refresh" content="0; ?url=([^"]+)"/);
      return m ? { redirect: new URL(m[1], `https://docs.datasance.com${p}`).pathname } : { page: true };
    }
  }
  return null;
}

function resolve(p) {
  const seen = [p];
  for (let i = 0; i < 8; i += 1) {
    const r = lookup(p);
    if (r && r.page) return { ok: true, seen };
    const next = r ? r.redirect : legacyPathRewrite(p);
    if (!next) return { ok: false, seen };
    p = next;
    seen.push(p);
  }
  return { ok: false, seen: [...seen, '(loop)'] };
}

const variants = (p) => [
  p,
  `/iofog${p === '/' ? '/' : p}`.replace(/\/potctl\/potctl/g, '/iofogctl/iofogctl'),
  ...['3.9.0', '3.9.1', '3.9.2'].map((v) => `/v${v}${p === '/' ? '/' : p}`),
];

const failures = [];
let checked = 0;
let skipped = 0;
for (const { path: p, archive } of live) {
  if (archive && !withArchive) {
    skipped += 1;
    continue;
  }
  for (const v of variants(p)) {
    checked += 1;
    const r = resolve(v);
    if (!r.ok) failures.push(r.seen.join(' -> '));
  }
}
console.log(
  `Live URLs: ${live.length} paths, ${checked} URLs checked, ${skipped} archive paths skipped, build ${buildDir}`,
);
if (failures.length) {
  console.error(`${failures.length} URL(s) end nowhere:`);
  for (const f of failures) console.error(`  - ${f}`);
  process.exit(1);
}
console.log('OK');
