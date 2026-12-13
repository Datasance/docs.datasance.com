#!/usr/bin/env node
// Copy the Datasance docs skill pack into a component repo (Phase 8, D8.2; decision D12).
//
// The pack is edited only here, in .claude/skills/ of the docs repo. This script copies the
// skills whose scopes include "component" (see .claude/skills/datasance-docs/pack.json) into
// <component-repo>/.claude/skills/, together with src/config/versions.json (for the linter's
// V1 check) and PACK_SOURCE.json, which records the docs commit the copy came from.
//
// Usage (from the docs repo root):
//   node scripts/skills/sync-docs-skills.js <path-to-component-repo>          copy
//   node scripts/skills/sync-docs-skills.js <path-to-component-repo> --check  exit 1 if the copy is stale
//
// The copy lands in .claude/, which stays in the Datasance repos and is left out of upstream
// pull requests to eclipse-iofog (decision R4). Commit it in the component repo like any change.

const fs = require('node:fs');
const path = require('node:path');
const { execSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..', '..');
const SKILLS = path.join(ROOT, '.claude', 'skills');
const pack = JSON.parse(fs.readFileSync(path.join(SKILLS, 'datasance-docs', 'pack.json'), 'utf8'));

const args = process.argv.slice(2);
const check = args.includes('--check');
const target = args.find((a) => !a.startsWith('--'));
if (!target || !fs.existsSync(target)) {
  console.error('usage: node scripts/skills/sync-docs-skills.js <path-to-component-repo> [--check]');
  process.exit(2);
}
const dest = path.join(path.resolve(target), '.claude', 'skills');

function listFiles(dir, base = dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? listFiles(p, base) : [path.relative(base, p)];
  });
}

let commit = 'unknown';
try { commit = execSync('git rev-parse --short HEAD', { cwd: ROOT }).toString().trim(); } catch { /* not a git checkout */ }
let dirty = false;
try { dirty = execSync('git status --porcelain -- .claude/skills src/config/versions.json', { cwd: ROOT }).toString().trim() !== ''; } catch { /* ignore */ }

// What the component repo should hold: relative path -> content
const want = new Map();
const names = pack.skills.filter((s) => s.scopes.includes('component')).map((s) => s.name);
for (const name of names) {
  for (const f of listFiles(path.join(SKILLS, name))) {
    want.set(path.join(name, f), fs.readFileSync(path.join(SKILLS, name, f)));
  }
}
want.set(path.join('datasance-docs', 'versions.json'), fs.readFileSync(path.join(ROOT, 'src', 'config', 'versions.json')));
want.set(path.join('datasance-docs', 'PACK_SOURCE.json'), Buffer.from(JSON.stringify({
  _readme: 'Copied from Datasance/docs.datasance.com by scripts/skills/sync-docs-skills.js. Do not edit here; change the docs repo and sync again.',
  source: 'Datasance/docs.datasance.com',
  commit: dirty ? `${commit}+local` : commit,
  skills: names,
}, null, 2) + '\n'));

// What it holds now: every datasance-docs* skill folder
const have = new Map();
if (fs.existsSync(dest)) {
  for (const d of fs.readdirSync(dest)) {
    if (!d.startsWith('datasance-docs')) continue;
    for (const f of listFiles(path.join(dest, d))) have.set(path.join(d, f), fs.readFileSync(path.join(dest, d, f)));
  }
}

const isStamp = (k) => k.endsWith('PACK_SOURCE.json');
const changed = [...want.keys()].filter((k) => !isStamp(k) && (!have.has(k) || !have.get(k).equals(want.get(k))));
const removed = [...have.keys()].filter((k) => !want.has(k));

if (check) {
  if (changed.length || removed.length) {
    console.error(`Docs skill pack in ${dest} is out of date (${changed.length} changed or new, ${removed.length} to remove).`);
    for (const k of [...changed, ...removed]) console.error(`  ${k}`);
    console.error('Run: node scripts/skills/sync-docs-skills.js <repo> from Datasance/docs.datasance.com');
    process.exit(1);
  }
  console.log(`Docs skill pack in ${dest} is up to date.`);
  process.exit(0);
}

for (const k of removed) fs.rmSync(path.join(dest, k));
for (const [k, buf] of want) {
  fs.mkdirSync(path.dirname(path.join(dest, k)), { recursive: true });
  fs.writeFileSync(path.join(dest, k), buf);
}
for (const d of fs.existsSync(dest) ? fs.readdirSync(dest) : []) {
  const p = path.join(dest, d);
  if (d.startsWith('datasance-docs') && fs.statSync(p).isDirectory() && listFiles(p).length === 0) fs.rmSync(p, { recursive: true });
}
console.log(`Synced ${names.length} skills to ${dest} from docs commit ${commit}${dirty ? ' (with local changes)' : ''}: ${changed.length} files changed or new, ${removed.length} removed.`);
console.log('Commit .claude/skills/ in the component repo. Leave .claude/ out of upstream pull requests (decision R4).');
