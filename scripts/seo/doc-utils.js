const fs = require('fs');
const path = require('path');
const matter = require('gray-matter');

const DOCS_DIR = path.join(__dirname, '..', '..', 'docs');
const SITE_URL = 'https://docs.datasance.com';


const DOCS_BASE_PATH = '';
const CLI_NAME = 'potctl';
const PRODUCT_NAME = 'Datasance PoT';
const REGISTRY = 'ghcr.io/datasance';
const API_VERSION = 'datasance.com/v3';
/** Keep in step with src/config/distribution.ts. Current docs only; snapshots stay literal. */
const versions = require('../../src/config/versions.json');
const PLATFORM_TRAIN = versions.platformTrain;
const EDGELET_VERSION = versions.edgeletVersion;
const OPERATOR_CHART_VERSION = versions.operatorChartVersion;
const ONNX_VERSION = versions.onnxVersion;
const ONNX_DASHBOARD_VERSION = versions.onnxDashboardVersion;
const ONNX_RUNTIME_VERSION = versions.onnxRuntimeVersion;
/** Same rule as VERSION_PLACEHOLDERS in src/config/distribution.ts: camelCase key to UPPER_SNAKE. */
const VERSION_PLACEHOLDERS = Object.entries(versions)
  .filter(([key]) => key !== '_readme' && key !== 'docsLabel')
  .map(([key, value]) => [key.replace(/([A-Z])/g, '_$1').toUpperCase(), value]);
/** <ComponentVersion name="..." />, as in src/config/distribution.ts COMPONENT_VERSIONS. */
const COMPONENT_VERSIONS = {
  controller: versions.controllerVersion,
  potctl: versions.potctlVersion,
  operator: versions.operatorVersion,
  router: versions.routerVersion,
  nats: versions.natsVersion,
  natsServer: versions.natsServerVersion,
  edgelet: versions.edgeletVersion,
  edgeletKube: versions.edgeletKubeVersion,
  console: versions.consoleVersion,
  goSdk: versions.goSdkVersion,
  chart: versions.operatorChartVersion,
  onnx: versions.onnxVersion,
  onnxDashboard: versions.onnxDashboardVersion,
};
const GITHUB_ORG_URL =
  'https://github.com/Datasance';
const HELM_REPO_URL =
  'https://datasance.github.io/iofog-operator';
const OPERATOR_CHART_README_URL = `${GITHUB_ORG_URL}/iofog-operator/blob/develop/charts/iofog-operator/README.md`;
const OPERATOR_CHART_VALUES_SCHEMA_URL = OPERATOR_CHART_README_URL.replace(
  '/README.md',
  '/values.schema.json',
);
const CONTROLPLANE_CRD_RESOURCE =
  'controlplanes.datasance.com';
const CLI_REPO_EDGELET_ASSETS_URL = `${GITHUB_ORG_URL}/${CLI_NAME}/tree/develop/assets/edgelet`;
/** Download page export. Matches the current platform train. */
const CLI_VERSION = PLATFORM_TRAIN;

/** @param {string} docId */
function docFilePath(docId) {
  // Authored pages are .mdx. Component reference pages imported from the submodules are .md.
  const mdx = path.join(DOCS_DIR, `${docId}.mdx`);
  const md = path.join(DOCS_DIR, `${docId}.md`);
  return fs.existsSync(mdx) || !fs.existsSync(md) ? mdx : md;
}

/**
 * @param {string} docId
 * @returns {{ title: string, description: string, slug: string, filePath: string }}
 */
function loadDocMeta(docId) {
  const filePath = docFilePath(docId);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing doc for llms config: ${docId} (${filePath})`);
  }

  const raw = fs.readFileSync(filePath, 'utf8');
  const { data } = matter(raw);
  const slug =
    typeof data.slug === 'string'
      ? data.slug
      : `/${docId.replace(/\/README$/, '').replace(/\/index$/, '')}`;

  return {
    title: typeof data.title === 'string' ? data.title : docId,
    description: typeof data.description === 'string' ? data.description : '',
    slug: slug.endsWith('/') && slug.length > 1 ? slug.slice(0, -1) : slug,
    filePath,
  };
}

/** @param {string} slug */
function slugToUrl(slug) {
  if (slug === '/') {
    return DOCS_BASE_PATH ? `${SITE_URL}${DOCS_BASE_PATH}/` : `${SITE_URL}/`;
  }
  const pathPart = slug.startsWith('/') ? slug : `/${slug}`;
  return `${SITE_URL}${DOCS_BASE_PATH}${pathPart}`;
}

/**
 * @param {string} docId
 * @returns {{ title: string, url: string, description: string }}
 */
function docLink(docId, titleOverride) {
  const meta = loadDocMeta(docId);
  return {
    title: titleOverride ?? meta.title,
    url: slugToUrl(meta.slug),
    description: meta.description,
  };
}

/** @param {string} raw */
function mdxToPlainMarkdown(raw) {
  const { content } = matter(raw);

  return (
    content
      // Drop MDX imports/exports and JSX component tags we cannot render offline.
      // Drop HTML comments: import notes, linter switches and review markers.
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/^import .+$/gm, '')
      .replace(/^export .+$/gm, '')
      .replace(/<PlatformTrain\s*\/>/g, PLATFORM_TRAIN)
      .replace(/<EdgeletVersion\s*\/>/g, EDGELET_VERSION)
      .replace(/<ChartVersion\s*\/>/g, OPERATOR_CHART_VERSION)
      .replace(/<ComponentVersion\s+name="(\w+)"\s*\/>/g, (m, name) => COMPONENT_VERSIONS[name] ?? m)
      .replace(/<\/?[A-Z][A-Za-z0-9]*[^>]*>/g, '')
      .replace(/\{\{CLI_NAME\}\}/g, CLI_NAME)
      .replace(/\{CLI_NAME\}/g, CLI_NAME)
      .replace(/\{PRODUCT_NAME\}/g, PRODUCT_NAME)
      .replace(/\{\{REGISTRY\}\}/g, REGISTRY)
      .replace(/\{REGISTRY\}/g, REGISTRY)
      .replace(/\{\{API_VERSION\}\}/g, API_VERSION)
      .replace(/\{API_VERSION\}/g, API_VERSION)
      .replace(/\{\{PLATFORM_TRAIN\}\}/g, PLATFORM_TRAIN)
      .replace(/\{PLATFORM_TRAIN\}/g, PLATFORM_TRAIN)
      .replace(/\{\{EDGELET_VERSION\}\}/g, EDGELET_VERSION)
      .replace(/\{EDGELET_VERSION\}/g, EDGELET_VERSION)
      .replace(/\{\{OPERATOR_CHART_VERSION\}\}/g, OPERATOR_CHART_VERSION)
      .replace(/\{OPERATOR_CHART_VERSION\}/g, OPERATOR_CHART_VERSION)
      .replace(/\{\{ONNX_VERSION\}\}/g, ONNX_VERSION)
      .replace(/\{\{ONNX_DASHBOARD_VERSION\}\}/g, ONNX_DASHBOARD_VERSION)
      .replace(/\{\{ONNX_RUNTIME_VERSION\}\}/g, ONNX_RUNTIME_VERSION)
      .replace(/\{\{([A-Z_]+)\}\}/g, (m, name) => {
        const hit = VERSION_PLACEHOLDERS.find(([key]) => key === name);
        return hit ? hit[1] : m;
      })
      .replace(/\{HELM_REPO_URL\}/g, HELM_REPO_URL)
      .replace(/\{OPERATOR_CHART_README_URL\}/g, OPERATOR_CHART_README_URL)
      .replace(/\{OPERATOR_CHART_VALUES_SCHEMA_URL\}/g, OPERATOR_CHART_VALUES_SCHEMA_URL)
      .replace(/\{CONTROLPLANE_CRD_RESOURCE\}/g, CONTROLPLANE_CRD_RESOURCE)
      .replace(/\{CLI_REPO_EDGELET_ASSETS_URL\}/g, CLI_REPO_EDGELET_ASSETS_URL)
      .replace(/\{GITHUB_ORG_URL\}/g, GITHUB_ORG_URL)
      .replace(/\{CLI_VERSION\}/g, CLI_VERSION)
      .replace(/\n{3,}/g, '\n\n')
      .trim()
  );
}

/**
 * @param {string} docId
 * @returns {{ title: string, url: string, body: string }}
 */
function loadDocContent(docId) {
  const meta = loadDocMeta(docId);
  const raw = fs.readFileSync(meta.filePath, 'utf8');
  return {
    title: meta.title,
    url: slugToUrl(meta.slug),
    body: mdxToPlainMarkdown(raw),
  };
}

module.exports = {
  mdxToPlainMarkdown,
  SITE_URL,
  DOCS_BASE_PATH,
  CLI_NAME,
  PRODUCT_NAME,
  docLink,
  loadDocContent,
  slugToUrl,
};
