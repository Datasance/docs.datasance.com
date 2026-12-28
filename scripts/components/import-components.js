#!/usr/bin/env node
/**
 * Import component reference pages from the git submodules in components/ (Phase 8, D8.2 spike;
 * decisions D5, D6 and R2). Contract: .claude/skills/datasance-docs/references/contract.md.
 *
 * For each components/<repo>/ it reads docs/docs.<repo>.yaml when it exists, for a second product
 * with its own releases in a repo that has another submodule here. Else it reads the stand-in
 * components/overrides/<repo>/docs.yaml, else docs/docs.yaml. It writes the listed pages to
 * docs/reference/<component>/ (generated, git-ignored):
 *
 *  - Pages are read as CommonMark: the importer adds `mdx: {format: md}` to the front matter.
 *  - URL: /reference/<route>/<file name>/, where a section's route defaults to the component name;
 *    the manifest's index page is /reference/<component>/, a section's index is /reference/<route>/.
 *    Two pages of any components never share a URL. A section `glob` lists generated pages.
 *    A route that starts with "/" is a full site path in the learning path (LEARNING_PREFIXES),
 *    for a component guide that keeps a Get started or Learn URL. A leading number prefix in a
 *    file name (01-) orders pages on GitHub and is left out of the URL.
 *  - Sidebar: one folder per manifest section (with _category_.json), in manifest order.
 *  - Links: to a listed page -> its site URL; to the OpenAPI spec -> /api/<component>;
 *    to anything else in the repo -> GitHub at the pinned commit. Images are copied.
 *  - Pages not in the manifest (internal notes) are never imported.
 *  - Version variables ({{EDGELET_VERSION}} and the others) are filled by the site's remark plugin.
 *  - Edit links point at the component repo's develop branch.
 *
 * A contract gap (missing front matter, description length, audience) is filled with a fallback
 * and reported. --strict turns gaps into a failure (for D8.5). Exit 1 on a broken manifest.
 *
 * Usage: node scripts/components/import-components.js [--strict] [--quiet]
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const yaml = require('js-yaml');

const ROOT = path.resolve(__dirname, '..', '..');
const COMPONENTS = path.join(ROOT, 'components');
const OUT_ROOT = path.join(ROOT, 'docs', 'reference');
const GITHUB_ORG = 'https://github.com/Datasance';
// GitHub URL of a submodule, from .gitmodules: the folder name is not always the repo name
// (components/go-sdk is Datasance/iofog-go-sdk).
function githubRepoUrl(repo) {
  try {
    const url = execSync(`git config -f .gitmodules --get submodule.components/${repo}.url`, { cwd: ROOT, encoding: 'utf8' }).trim();
    if (url) return url.replace(/\.git$/, '');
  } catch (e) {
    // Not listed in .gitmodules: fall back to the folder name.
  }
  return `${GITHUB_ORG}/${repo}`;
}
const AUDIENCES = ['operator', 'developer', 'contributor'];
// Learning-path paths a section route may claim with a leading "/" (locked URL map, path rule 1).
const LEARNING_PREFIXES = ['/get-started/', '/learn/', '/guides/', '/tutorials/'];

const strict = process.argv.includes('--strict');
const quiet = process.argv.includes('--quiet');

const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const baseName = (p) => path.basename(p).replace(/\.(md|ya?ml|json)$/i, '').replace(/^\d+-(?=.)/, '').toLowerCase();
// URL prefix of a section route: /reference/<route> or, for a learning-path route, the route itself.
const routeBase = (route) => (route.startsWith('/') ? route : `/reference/${route}`);

function parsePage(text) {
  const m = text.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!m) return { fm: {}, body: text, hadFrontMatter: false };
  return { fm: yaml.load(m[1]) || {}, body: text.slice(m[0].length), hadFrontMatter: true };
}

function firstHeading(body) {
  const m = body.match(/^#\s+(.+?)\s*#*\s*$/m);
  return m ? m[1].replace(/`/g, '').trim() : null;
}

function firstParagraph(body) {
  const blocks = body.replace(/```[\s\S]*?```/g, '').split(/\n\s*\n/);
  for (const b of blocks) {
    const t = b.trim();
    if (!t || /^(#|\||>|-|\*|\d+\.|<|!\[)/.test(t)) continue;
    return t.replace(/\s+/g, ' ').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*_]/g, '');
  }
  return '';
}

function rewriteLinks(body, ctx) {
  // Leave fenced code alone; rewrite inline links, images and HTML img src outside code.
  const parts = body.split(/(^```[\s\S]*?^```[ \t]*$)/m);
  return parts.map((part, i) => {
    if (i % 2 === 1) return part;
    const code = [];
    let s = part.replace(/`[^`\n]*`/g, (m) => { code.push(m); return `\u0000${code.length - 1}\u0000`; });
    // A linked image (a badge): [![alt](image)](target). Rewrite the outer target first; the
    // inner image is handled by the next pattern.
    s = s.replace(/\[(!\[[^\]]*\]\([^)\s]+\))\]\(([^)\s]+)\)/g, (all, img, target) =>
      `[${img}](${resolveTarget(target, ctx, false)})`);
    s = s.replace(/(!?)\[([^\]]*)\]\(([^)\s]+)(\s+"[^"]*")?\)/g, (all, bang, text, target, title = '') =>
      `${bang}[${text}](${resolveTarget(target, ctx, !!bang)}${title})`);
    s = s.replace(/(<img\s[^>]*src=")([^"]+)(")/g, (all, a, target, b) => `${a}${resolveTarget(target, ctx, true)}${b}`);
    return s.replace(/\u0000(\d+)\u0000/g, (m, n) => code[Number(n)]);
  }).join('');
}

function resolveTarget(target, ctx, isImage) {
  if (/^([a-z][a-z0-9+.-]*:|#|\/)/i.test(target)) return target; // absolute URL, anchor, site path
  const [p, hash = ''] = target.split('#');
  const anchor = hash ? `#${hash}` : '';
  const repoRel = path.posix.normalize(path.posix.join(path.posix.dirname(ctx.srcRel), p));
  if (repoRel.startsWith('..')) return target;
  const docsRel = path.posix.relative('docs', repoRel); // manifest paths are docs-relative, ../README.md included
  if (isImage) {
    const abs = path.join(ctx.repoDir, repoRel);
    if (fs.existsSync(abs) && fs.statSync(abs).isFile()) {
      const name = `${slugify(path.dirname(repoRel))}-${path.basename(repoRel)}`;
      fs.mkdirSync(path.join(ctx.outDir, 'img'), { recursive: true });
      fs.copyFileSync(abs, path.join(ctx.outDir, 'img', name));
      ctx.stats.images += 1;
      return path.posix.relative(path.posix.dirname(ctx.outRel), `img/${name}`) || `img/${name}`;
    }
    return target;
  }
  if (docsRel && ctx.pageUrls.has(docsRel)) { ctx.stats.siteLinks += 1; return ctx.pageUrls.get(docsRel) + anchor; }
  if (docsRel && ctx.apiUrls.has(docsRel)) { ctx.stats.siteLinks += 1; return ctx.apiUrls.get(docsRel); }
  const abs = path.join(ctx.repoDir, repoRel);
  const kind = fs.existsSync(abs) && fs.statSync(abs).isDirectory() ? 'tree' : 'blob';
  if (!fs.existsSync(abs)) ctx.gaps.push(`${ctx.srcRel}: link to missing file ${target}`);
  ctx.stats.githubLinks += 1;
  return `${ctx.repoUrl}/${kind}/${ctx.commit}/${repoRel}${anchor}`;
}

// URLs taken by pages of every component imported so far: no two pages may share one.
const claimedUrls = new Map();

// Section `glob`: a docs-relative pattern whose last segment may hold * and ?, for example
// potctl_md/potctl*.md. Matches are sorted by file name and follow the section's `pages`.
function expandGlob(repoDir, pattern, listed, sectionIndex) {
  if (!pattern) return [];
  const dir = path.posix.dirname(pattern);
  const re = new RegExp(`^${path.posix.basename(pattern).replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]*').replace(/\?/g, '[^/]')}$`);
  const abs = path.join(repoDir, 'docs', dir);
  if (!fs.existsSync(abs)) throw new Error(`${path.basename(repoDir)}: glob ${pattern} names a missing folder`);
  const skip = new Set([...listed.map((p) => (typeof p === 'string' ? p : p.path)), sectionIndex].filter(Boolean));
  return fs.readdirSync(abs).filter((f) => re.test(f)).sort()
    .map((f) => (dir === '.' ? f : `${dir}/${f}`)).filter((p) => !skip.has(p));
}

// Titles of the pages written in this repo (the learning path and release notes). A generated
// page with the same title gets the component name in its browser title, so search results and
// tabs tell the two apart; its sidebar label and its own "# heading" stay as written.
const AUTHORED_DIRS = ['get-started', 'learn', 'guides', 'tutorials', 'release-notes', 'contributing'];
let authoredTitles;
function authoredTitleSet() {
  if (authoredTitles) return authoredTitles;
  authoredTitles = new Set();
  const walk = (dir) => {
    if (!fs.existsSync(dir)) return;
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name.endsWith('.mdx')) {
        const { fm } = parsePage(fs.readFileSync(p, 'utf8'));
        if (fm.title) authoredTitles.add(String(fm.title).toLowerCase());
      }
    }
  };
  for (const d of AUTHORED_DIRS) walk(path.join(ROOT, 'docs', d));
  return authoredTitles;
}

function importComponent(repo) {
  const repoDir = path.join(COMPONENTS, repo);
  const repoUrl = githubRepoUrl(repo);
  const named = path.join(repoDir, 'docs', `docs.${repo}.yaml`);
  const own = path.join(repoDir, 'docs', 'docs.yaml');
  const override = path.join(COMPONENTS, 'overrides', repo, 'docs.yaml');
  const manifestFile = [named, override, own].find((f) => fs.existsSync(f)) ?? null;
  if (!manifestFile) return null;
  const man = yaml.load(fs.readFileSync(manifestFile, 'utf8'));
  const errors = [];
  if (man.contract !== 1) errors.push('contract must be 1');
  if (!man.component || !/^[a-z0-9-]+$/.test(man.component)) errors.push('component must be a lower-case name');
  if (!Array.isArray(man.sections) || !man.sections.length) errors.push('sections must list at least one section');
  if (errors.length) throw new Error(`${path.relative(ROOT, manifestFile)}: ${errors.join('; ')}`);

  const commit = execSync('git rev-parse HEAD', { cwd: repoDir }).toString().trim();
  const comp = man.component;
  const outDir = path.join(OUT_ROOT, comp);
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });

  // Collect pages and their URLs first, so links between them resolve.
  const pageUrls = new Map(); // docs-relative path -> site URL
  const apiUrls = new Map();
  const names = new Map(); // "<route>/<name>" -> docs-relative path
  const pages = [];
  const apis = [];
  const claim = (url, entryPath) => {
    const owner = claimedUrls.get(url);
    if (owner && owner !== `${repo}:${entryPath}`) throw new Error(`${comp}: ${entryPath} maps to ${url}, which ${owner} already uses`);
    claimedUrls.set(url, `${repo}:${entryPath}`);
  };
  const add = (p, section, position, asSectionIndex = false) => {
    const entry = typeof p === 'string' ? { path: p, type: 'page' } : { type: 'page', ...p };
    if (entry.type === 'openapi') {
      apiUrls.set(entry.path, `/api/${comp}`);
      apis.push({ spec: `components/${repo}/docs/${entry.path}`, href: `/api/${comp}`, label: `${man.title || comp} API`, position: section.index + 2 });
      return;
    }
    const name = baseName(entry.path);
    let url;
    if (!section) {
      url = `/reference/${comp}/`;
    } else if (asSectionIndex) {
      url = `${routeBase(section.route)}/`;
    } else {
      const key = `${section.route}/${name}`;
      if (names.has(key)) throw new Error(`${comp}: ${entry.path} and ${names.get(key)} both map to ${routeBase(section.route)}/${name}/`);
      names.set(key, entry.path);
      url = `${routeBase(section.route)}/${name}`;
    }
    claim(url.replace(/\/$/, ''), entry.path);
    pageUrls.set(entry.path, url);
    pages.push({ ...entry, name, section, position, url, sectionIndex: asSectionIndex });
  };
  if (man.index) add(man.index, null, 0);
  man.sections.forEach((sec, si) => {
    const route = sec.route || comp;
    const learning = route.startsWith('/');
    const shape = /^\/?[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(route);
    if (!shape || (learning && !LEARNING_PREFIXES.some((pre) => `${route}/`.startsWith(pre) && route.length > pre.length - 1)))
      throw new Error(`${comp}: section "${sec.title}": route must be a lower-case path under /reference/, for example ${comp}/modules, or a learning-path path that starts with ${LEARNING_PREFIXES.join(', ')}`);
    const section = { ...sec, index: si, route };
    if (sec.index) add(sec.index, section, 0, true);
    const listed = [...(sec.pages || []), ...expandGlob(repoDir, sec.glob, sec.pages || [], sec.index)];
    listed.forEach((p, pi) => add(p, section, pi + 1));
  });

  const gaps = [];
  const stats = { pages: 0, siteLinks: 0, githubLinks: 0, images: 0 };
  man.sections.forEach((sec, si) => {
    if (!pages.some((pg) => pg.section && pg.section.index === si)) return;
    const dir = path.join(outDir, `${String(si + 1).padStart(2, '0')}-${slugify(sec.title)}`);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, '_category_.json'), JSON.stringify({ label: sec.title, position: si + 2, collapsed: false }, null, 2) + '\n');
  });

  for (const pg of pages) {
    const srcRel = path.posix.normalize(`docs/${pg.path}`); // ../README.md -> README.md, for edit links
    const src = path.join(repoDir, srcRel);
    if (!fs.existsSync(src)) { gaps.push(`${srcRel}: listed in the manifest but missing`); continue; }
    const { fm, body, hadFrontMatter } = parsePage(fs.readFileSync(src, 'utf8'));
    const sub = pg.section ? `${String(pg.section.index + 1).padStart(2, '0')}-${slugify(pg.section.title)}/` : '';
    // A section index is the folder's index.md, so the sidebar uses it as the category page.
    const outRel = `${sub}${pg.section && !pg.sectionIndex ? pg.name : 'index'}.md`;
    const ctx = { repo, repoUrl, repoDir, commit, srcRel, outDir, outRel, pageUrls, apiUrls, gaps, stats };

    if (!hadFrontMatter) gaps.push(`${srcRel}: no front matter`);
    const title = fm.title || firstHeading(body) || pg.name;
    if (!fm.title && hadFrontMatter) gaps.push(`${srcRel}: no title`);
    let description = fm.description;
    if (!description || description.length < 50 || description.length > 160) {
      if (hadFrontMatter) gaps.push(`${srcRel}: description must be 50 to 160 characters`);
      if (!description) {
        const para = firstParagraph(body);
        description = para.length > 160 ? `${para.slice(0, 157).replace(/\s+\S*$/, '')}...` : para;
      }
    }
    if (hadFrontMatter && !AUDIENCES.includes(fm.audience)) gaps.push(`${srcRel}: audience must be one of ${AUDIENCES.join(', ')}`);

    const clash = authoredTitleSet().has(String(title).toLowerCase());
    const outFm = {
      ...fm,
      title: clash ? `${title} (${man.title || comp})` : title,
      ...(clash && !fm.sidebar_label && pg.section ? { sidebar_label: title } : {}),
      ...(description ? { description } : {}),
      mdx: { format: 'md' },
      slug: pg.url,
      sidebar_position: pg.position,
      ...(pg.section ? {} : { sidebar_label: 'Overview' }),
      custom_edit_url: `${repoUrl}/edit/develop/${srcRel}`,
    };
    delete outFm.audience;
    const banner = `<!-- Generated by scripts/components/import-components.js from ${repo}@${commit.slice(0, 7)} ${srcRel}. Edit it in the component repo. -->\n\n`;
    fs.writeFileSync(path.join(outDir, outRel), `---\n${yaml.dump(outFm, { lineWidth: -1 })}---\n\n${banner}${rewriteLinks(body, ctx)}`);
    stats.pages += 1;
  }
  // A component whose pages all live in the learning path gets no category in the reference sidebar.
  const inReference = pages.some((pg) => pg.url.startsWith('/reference/')) || apis.length > 0;
  fs.writeFileSync(path.join(outDir, '_import.json'), JSON.stringify({ repo, component: comp, title: man.title || comp, commit, manifest: path.relative(ROOT, manifestFile), inReference, apis, stats, gaps }, null, 2) + '\n');
  return { repo, comp, commit, manifest: path.relative(ROOT, manifestFile), stats, gaps };
}

function main() {
  if (!fs.existsSync(COMPONENTS)) return;
  const repos = fs.readdirSync(COMPONENTS).filter((d) => d !== 'overrides' && fs.statSync(path.join(COMPONENTS, d)).isDirectory());
  let failed = false;
  for (const repo of repos) {
    if (!fs.existsSync(path.join(COMPONENTS, repo, '.git'))) {
      console.error(`components/${repo} is empty. Run: git submodule update --init`);
      failed = true;
      continue;
    }
    let r;
    try { r = importComponent(repo); } catch (e) { console.error(e.message); failed = true; continue; }
    if (!r) { if (!quiet) console.log(`components/${repo}: no docs.yaml, skipped`); continue; }
    if (!quiet) {
      console.log(`components/${repo} @ ${r.commit.slice(0, 7)} (${r.manifest}): ${r.stats.pages} pages, ${r.stats.siteLinks} site links, ${r.stats.githubLinks} GitHub links, ${r.stats.images} images, ${r.gaps.length} contract gaps`);
      for (const g of r.gaps) console.log(`  gap: ${g}`);
    }
    if (strict && r.gaps.length) failed = true;
  }
  if (failed) process.exit(1);
}

main();
