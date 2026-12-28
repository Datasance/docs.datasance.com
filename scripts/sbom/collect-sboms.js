#!/usr/bin/env node
/**
 * Copy each component's SBOM files from its submodule in components/ to static/sbom/<id>/
 * (generated, git-ignored), so the site serves them at /sbom/<id>/<file>. The list is
 * src/config/sbom-components.json; /release-notes/sbom links to the copies.
 *
 * The submodules are pinned to release tags (decision D6), so the copies match the versions in
 * src/config/versions.json. Exit 1 when a listed file is missing, so a release that drops an
 * SBOM file fails the build instead of leaving a dead download link.
 *
 * Usage: node scripts/sbom/collect-sboms.js [--quiet]
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const config = require(path.join(ROOT, 'src', 'config', 'sbom-components.json'));
const versions = require(path.join(ROOT, 'src', 'config', 'versions.json'));
const OUT = path.join(ROOT, 'static', 'sbom');
const quiet = process.argv.includes('--quiet');

fs.rmSync(OUT, { recursive: true, force: true });
const missing = [];
for (const c of config.components) {
  const src = path.join(ROOT, 'components', c.submodule, c.dir ?? '');
  const dest = path.join(OUT, c.id);
  fs.mkdirSync(dest, { recursive: true });
  let bytes = 0;
  for (const file of config.files) {
    const from = path.join(src, file);
    if (!fs.existsSync(from)) {
      missing.push(path.relative(ROOT, from));
      continue;
    }
    fs.copyFileSync(from, path.join(dest, file));
    bytes += fs.statSync(from).size;
  }
  if (!versions[c.version]) missing.push(`versions.json key ${c.version}`);
  if (!quiet) console.log(`sbom: ${c.id} ${versions[c.version]} -> static/sbom/${c.id}/ (${Math.round(bytes / 1024)} KB)`);
}
if (missing.length) {
  console.error(`sbom: missing ${missing.join(', ')}`);
  process.exit(1);
}
