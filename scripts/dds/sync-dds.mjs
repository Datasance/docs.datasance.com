#!/usr/bin/env node
// dds snapshot for the docs site (Phase 8 decision D8: dds tokens, type and colour,
// and the website header and footer as dds markup).
//
//   npm run dds:sync -- --dds ../dds   copy the pinned commit's files and write DDS_VERSION.json
//   npm run check:dds                  check every copied file against DDS_VERSION.json (CI)
//
// dds is a private repository, so the sync runs in a session that has a dds checkout;
// CI only runs the check. Files come from the pinned commit with `git show`, so local
// changes in the dds checkout never leak in.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const CONFIG = JSON.parse(readFileSync(join(ROOT, 'scripts/dds/dds-sync.json'), 'utf8'));
const VERSION_PATH = join(ROOT, 'src/dds/DDS_VERSION.json');
const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');
const args = process.argv.slice(2);

if (args.includes('--check')) {
  if (!existsSync(VERSION_PATH)) {
    console.error('src/dds/DDS_VERSION.json is missing. Run npm run dds:sync.');
    process.exit(1);
  }
  const version = JSON.parse(readFileSync(VERSION_PATH, 'utf8'));
  const problems = [];
  if (version.commit !== CONFIG.commit) problems.push(`DDS_VERSION.json is for ${version.commit}, dds-sync.json pins ${CONFIG.commit}`);
  const listed = new Set(version.files.map((f) => f.to));
  for (const f of CONFIG.files) if (!listed.has(f.to)) problems.push(`${f.to} is in dds-sync.json but not in DDS_VERSION.json`);
  for (const f of version.files) {
    const path = join(ROOT, f.to);
    if (!existsSync(path)) problems.push(`${f.to} is missing`);
    else if (sha256(readFileSync(path)) !== f.sha256) problems.push(`${f.to} differs from dds ${version.commit.slice(0, 7)}: edit dds, not the copy`);
  }
  if (problems.length) {
    for (const p of problems) console.error(p);
    process.exit(1);
  }
  console.log(`dds ${version.commit.slice(0, 7)}: ${version.files.length} files match`);
  process.exit(0);
}

const at = args.indexOf('--dds');
const ddsDir = resolve(at >= 0 ? args[at + 1] : join(ROOT, '../dds'));
const git = (gitArgs, opts = {}) => execFileSync('git', ['-C', ddsDir, ...gitArgs], { maxBuffer: 64 * 1024 * 1024, ...opts });
try {
  git(['cat-file', '-e', `${CONFIG.commit}^{commit}`], { stdio: 'ignore' });
} catch {
  console.error(`dds commit ${CONFIG.commit} is not in ${ddsDir}. Fetch it first: git -C ${ddsDir} fetch --depth=50 origin main`);
  process.exit(1);
}
const blobs = CONFIG.files.map((f) => ({ ...f, buf: git(['show', `${CONFIG.commit}:${f.from}`]) }));
const files = [];
for (const { buf, ...f } of blobs) {
  const dest = join(ROOT, f.to);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, buf);
  files.push({ ...f, sha256: sha256(buf) });
}
const committed = git(['show', '-s', '--format=%cI', CONFIG.commit], { encoding: 'utf8' }).trim();
const version = {
  $comment: 'Written by scripts/dds/sync-dds.mjs; do not edit. npm run check:dds compares every file with its sha256.',
  repository: CONFIG.repository,
  commit: CONFIG.commit,
  committed,
  files,
};
writeFileSync(VERSION_PATH, JSON.stringify(version, null, 2) + '\n');
console.log(`dds ${CONFIG.commit.slice(0, 7)} (${committed}): ${files.length} files`);
