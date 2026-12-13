#!/usr/bin/env node
// Deletes files under <out>/images that no archived HTML, JS or CSS file references (D8.1b).
const fs = require('fs');
const path = require('path');

const out = path.resolve(process.argv[2]);
const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? walk(p) : [p];
  });

const imagesDir = path.join(out, 'images');
if (!fs.existsSync(imagesDir)) process.exit(0);
const texts = walk(out)
  .filter((f) => /\.(html|js|css|json)$/.test(f))
  .map((f) => fs.readFileSync(f, 'utf8'))
  .join('\n');

let kept = 0;
let removed = 0;
for (const file of walk(imagesDir)) {
  const rel = '/' + path.relative(out, file).split(path.sep).join('/');
  const variants = [rel, encodeURI(rel), rel.slice(1)];
  if (variants.some((v) => texts.includes(v))) kept += 1;
  else {
    fs.rmSync(file);
    removed += 1;
  }
}
console.log(`images: kept ${kept}, removed ${removed}`);
