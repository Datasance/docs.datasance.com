#!/usr/bin/env node
/**
 * Post-build SEO: split sitemap (current vs legacy), generate llms.txt and llms-full.txt,
 * and write a Markdown copy of every docs page next to it (<page>.md, decision D10).
 */

const fs = require('fs');
const path = require('path');
const versions = require('../../src/config/versions.json');
const {
  SITE_URL,
  DOCS_BASE_PATH,
  CLI_NAME,
  PRODUCT_NAME,
  docLink,
  loadDocContent,
  mdxToPlainMarkdown,
} = require('./doc-utils');

function sitePath(pathname) {
  const base = DOCS_BASE_PATH.replace(/\/$/, '');
  const pathPart = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${SITE_URL}${base}${pathPart}`;
}
const { listLlmsFullDocIds } = require('./llms-config');
const {
  isLegacyDocPath,
  isUtilityPath,
  parseSitemapXml,
  sitemapItemsToXml,
  sitemapIndexXml,
  sitemapPriorityForUrl,
} = require('./sitemap-utils');

const BUILD_DIR = path.resolve(
  __dirname,
  '..',
  '..',
  process.env.DOCUSAURUS_BUILD_DIR ?? 'build',
);
const SITEMAP_PATH = path.join(BUILD_DIR, 'sitemap.xml');

/** @returns {Array<{ heading: string, entries: Array<{ docId: string, title?: string, note?: string, url?: string }> }>} */
function getLlmsSections() {
  return [
    {
      heading: 'Get started',
      entries: [
        { docId: 'get-started/welcome' },
        { docId: 'get-started/cli/introduction' },
        { docId: 'get-started/quick-start-local' },
        { docId: 'get-started/quick-start-kubernetes' },
        { docId: 'get-started/quick-start-remote' },
        { docId: 'get-started/eclipse-iofog-users' },
        { docId: 'reference/edgeops-console/01-edgeops-console/index' },
        { docId: 'get-started/edgeops-console/hosting' },
      ],
    },
    {
      heading: 'Learn',
      entries: [
        { docId: 'learn/overview' },
        { docId: 'learn/control-plane/overview' },
        { docId: 'learn/edgelet-nodes/overview' },
        { docId: 'learn/workloads/overview' },
        { docId: 'learn/config/overview' },
        { docId: 'learn/network/overview' },
        { docId: 'learn/message-bus/overview' },
        { docId: 'learn/access-control/overview' },
        { docId: 'learn/security/securing-cluster' },
        { docId: 'learn/platform-components/overview' },
      ],
    },
    {
      heading: 'Guides',
      entries: [
        { docId: 'guides/deploy/overview' },
        { docId: 'guides/deploy/embedded-oidc' },
        { docId: 'guides/deploy/external-oidc' },
        { docId: 'guides/nodes/overview' },
        { docId: 'guides/workloads/overview' },
        { docId: 'guides/operate/overview' },
        { docId: 'guides/operate/node-logs-and-exec', title: 'Node logs and exec' },
      ],
    },
    {
      heading: 'Tutorials',
      entries: [
        { docId: 'tutorials/overview', title: 'Learn by example' },
        { docId: 'tutorials/edge-ai-wafer-defect/overview', title: 'Edge AI wafer defect' },
        { docId: 'tutorials/acme-smart-plant/overview', title: 'Acme Smart Plant' },
      ],
    },
    {
      heading: 'Reference',
      entries: [
        { docId: 'reference/overview' },
        { docId: 'reference/documentation-archive' },
        { docId: 'reference/controller/index' },
        { docId: 'reference/cli/edgelet/index', title: 'Edgelet CLI' },
        { docId: 'reference/potctl/index', title: 'potctl reference' },
      ],
    },
    {
      heading: 'Release notes',
      entries: [
        { docId: 'release-notes/index', title: 'Release notes' },
        { docId: 'release-notes/whats-new' },
        { docId: 'release-notes/upgrading-to-v3-9' },
        {
          docId: 'release-notes/migrating-to-v3-8',
          note: 'Greenfield move from v3.7.',
        },
      ],
    },
    {
      heading: 'API',
      entries: [
        {
          docId: '__url__',
          title: 'Controller API',
          note: 'Interactive Controller API docs (OpenAPI).',
          url: sitePath('/api/controller'),
        },
        {
          docId: '__url__',
          title: 'Edgelet API',
          note: 'Interactive Edgelet API docs (OpenAPI).',
          url: sitePath('/api/edgelet'),
        },
      ],
    },
    {
      heading: 'Older docs',
      entries: [
        {
          docId: '__url__',
          title: 'v3.8.0 docs snapshot',
          note: 'Greenfield train. In-place upgrade to the current docs is supported.',
          url: sitePath('/v3.8.0/'),
        },
        {
          docId: '__url__',
          title: 'v3.7.3 docs snapshot',
          note: 'Frozen (Java Agent, ECN Viewer, Keycloak-first). Not the current train.',
          url: sitePath('/v3.7.3/'),
        },
      ],
    },
  ];
}

function splitSitemap() {
  if (!fs.existsSync(SITEMAP_PATH)) {
    throw new Error(`Missing ${SITEMAP_PATH}. Run docusaurus build first.`);
  }

  const xml = fs.readFileSync(SITEMAP_PATH, 'utf8');
  const items = parseSitemapXml(xml);

  const current = [];
  const legacy = [];

  for (const item of items) {
    const pathname =
      item.url
        .replace(SITE_URL, '')
        .replace(new RegExp(`^${DOCS_BASE_PATH.replace(/\/$/, '')}(?=\\/|$)`), '')
        .replace(/\/$/, '') || '/';
    if (isUtilityPath(pathname)) {
      continue;
    }
    const priority = sitemapPriorityForUrl(item.url, SITE_URL);
    const normalized = {
      ...item,
      priority: priority ?? item.priority ?? 0.5,
      changefreq: null,
    };
    if (isLegacyDocPath(pathname)) {
      legacy.push({ ...normalized, priority: 0.2 });
    } else {
      current.push(normalized);
    }
  }

  fs.writeFileSync(
    path.join(BUILD_DIR, 'sitemap-current.xml'),
    sitemapItemsToXml(current),
  );
  // Archived versions are noindex (scripts/archive), so the legacy sitemap is usually empty:
  // write it, and list it in the index, only when it has URLs.
  const sitemapPrefix = DOCS_BASE_PATH.replace(/\/$/, '') || '';
  const sitemaps = [`${sitemapPrefix}/sitemap-current.xml`];
  const legacyPath = path.join(BUILD_DIR, 'sitemap-legacy.xml');
  if (legacy.length) {
    fs.writeFileSync(legacyPath, sitemapItemsToXml(legacy));
    sitemaps.push(`${sitemapPrefix}/sitemap-legacy.xml`);
  } else if (fs.existsSync(legacyPath)) {
    fs.unlinkSync(legacyPath);
  }
  fs.writeFileSync(SITEMAP_PATH, sitemapIndexXml(SITE_URL, sitemaps));
  console.log(
    `postbuild-seo: sitemap split - current=${current.length}, legacy=${legacy.length}`,
  );
}

/** @param {{ docId: string, title?: string, note?: string, url?: string }} entry */
function resolveLlmsEntry(entry) {
  if (entry.docId === '__url__') {
    return {
      title: entry.title ?? entry.url ?? 'Link',
      url: entry.url ?? SITE_URL,
      description: entry.note ?? '',
    };
  }
  const link = docLink(entry.docId, entry.title);
  if (entry.note) {
    link.description = entry.note;
  }
  return link;
}

function generateLlmsTxt() {
  const lines = [
    `# ${PRODUCT_NAME} Documentation`,
    '',
    `> Official docs for platform train ${versions.docsLabel} (current release ${versions.platformTrain}, Edgelet ${versions.edgeletVersion}). In-place upgrade from v3.8.0 and earlier v3.9 releases. A move from v3.7 field deployments is greenfield.`,
    '',
    'Deploy a Control Plane on Kubernetes or remote hosts, connect Edgelet nodes, and run containerized microservices.',
    '',
    `${versions.docsLabel} upgrades in place from v3.8.0 and earlier v3.9 releases. A move from v3.7 needs a new Controller database, Edgelet v${versions.edgeletVersion} on every node, and ${CLI_NAME} v${versions.platformTrain}. Legacy Java iofog-agent and v3.7 field agents are not supported on this Controller.`,
    '',
    'The web UI is EdgeOps Console, embedded in the Controller image. Authentication defaults to embedded OIDC.',
    '',
    `Full corpus: [llms-full.txt](${sitePath('/llms-full.txt')}).`,
    '',
    'Every docs page also has a Markdown copy: add `.md` to its URL, for example',
    `${sitePath('/get-started/welcome.md')}.`,
    '',
  ];

  for (const section of getLlmsSections()) {
    lines.push(`## ${section.heading}`, '');
    for (const entry of section.entries) {
      const link = resolveLlmsEntry(entry);
      const suffix = link.description ? `: ${link.description}` : '';
      lines.push(`- [${link.title}](${link.url})${suffix}`);
    }
    lines.push('');
  }

  const output = lines.join('\n').trimEnd() + '\n';
  fs.writeFileSync(path.join(BUILD_DIR, 'llms.txt'), output);
  console.log(`postbuild-seo: wrote llms.txt (${output.length} bytes)`);
}

function generateLlmsFullTxt() {
  const blocks = [
    `# ${PRODUCT_NAME} Documentation (full corpus)`,
    '',
    `> Full text of the current ${versions.docsLabel} guides. Generated at build time. CLI command pages and OpenAPI specs are linked from llms.txt.`,
    '',
  ];

  const docIds = listLlmsFullDocIds();

  for (const docId of docIds) {
    const page = loadDocContent(docId);
    blocks.push(
      '---',
      '',
      `# ${page.title}`,
      '',
      `Source: ${page.url}`,
      '',
      page.body,
      '',
    );
  }

  const output = blocks.join('\n').trimEnd() + '\n';
  fs.writeFileSync(path.join(BUILD_DIR, 'llms-full.txt'), output);
  console.log(`postbuild-seo: wrote llms-full.txt (${output.length} bytes)`);
}

/**
 * Docs metadata written by the docs plugin during the build: one JSON file per page, with
 * its source file and its permalink. Every docs page, the generated reference included.
 */
function listBuiltDocs() {
  const dir = path.resolve(__dirname, '..', '..', '.docusaurus', 'docusaurus-plugin-content-docs', 'default');
  if (!fs.existsSync(dir)) {
    throw new Error(`Missing ${dir}. Run docusaurus build first.`);
  }
  return fs
    .readdirSync(dir)
    .filter((name) => name.startsWith('site-docs-') && name.endsWith('.json'))
    .map((name) => JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8')))
    .filter((doc) => doc.permalink && doc.source && doc.source.startsWith('@site/'));
}

/** <page>.md beside each page: /learn/network -> build/learn/network.md, / -> build/index.md. */
function writeMarkdownCopies() {
  let count = 0;
  for (const doc of listBuiltDocs()) {
    const sourcePath = path.resolve(__dirname, '..', '..', doc.source.replace(/^@site\//, ''));
    if (!fs.existsSync(sourcePath)) {
      throw new Error(`Missing source for ${doc.permalink}: ${doc.source}`);
    }
    const permalink = doc.permalink.replace(/\/$/, '') || '/index';
    const target = path.join(BUILD_DIR, `${permalink}.md`);
    const body = mdxToPlainMarkdown(fs.readFileSync(sourcePath, 'utf8'));
    // Most sources open with their own "# Title"; add one only when they don't.
    const lines = body.startsWith('# ') ? [] : [`# ${doc.title}`, ''];
    lines.push(`Source: ${sitePath(doc.permalink)}`, '', body, '');
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, lines.join('\n'));
    count += 1;
  }
  console.log(`postbuild-seo: wrote ${count} Markdown page copies`);
}

function main() {
  splitSitemap();
  generateLlmsTxt();
  generateLlmsFullTxt();
  writeMarkdownCopies();
}

if (require.main === module) {
  main();
}

module.exports = {
  getLlmsSections,
};
