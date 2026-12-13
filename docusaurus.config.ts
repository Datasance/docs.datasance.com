import { themes as prismThemes } from 'prism-react-renderer';
import type { Config } from '@docusaurus/types';
import type * as Preset from '@docusaurus/preset-classic';
import type * as Redocusaurus from 'redocusaurus';
import path from 'path';
import { createRequire } from 'node:module';
import {
  BASE_PATH,
  FOOTER_COPYRIGHT,
  FAVICON,
  GITHUB_ORG_URL,
  SITE_KEYWORDS,
  LINKEDIN_URL,
  NAVBAR_LOGO,
  PRODUCT_NAME,
  SHOW_LINKEDIN,
  SHOW_TRIAL_CTA,
  SITE_TAGLINE,
  SOCIAL_CARD_IMAGE,
  TRIAL_URL,
  getSiteCustomFields,
  DOCS_VERSION_LABEL,
} from './src/config/distribution';
import { applySitemapPriorities, SITEMAP_IGNORE_PATTERNS } from './scripts/seo/sitemap-utils';
import flavorYamlMdxPlugin from './src/plugins/flavorYamlMdxPlugin';
import remarkFlavorPlaceholders from './src/remark/remarkFlavorPlaceholders';
import remarkMovedDocLinks from './src/remark/remarkMovedDocLinks';

const require = createRequire(import.meta.url);
const { getLearnMigrationRedirects } = require('./scripts/url-migration-redirects.js');
const { toClientRedirects, createReferenceRedirects } = require('./scripts/reference-moved-redirects.js');

/** Frozen archive versions served from the `archive` branch (D8.1b), with their start page. */
const ARCHIVED_VERSIONS: [string, string][] = [
  ['v3.8.0', '/v3.8.0/'],
  ['v3.7.3', '/v3.7.3/'],
  ['v3.7.1', '/v3.7.1/'],
  ['v3.7.0', '/v3.7.0/'],
  ['v3.6.0', '/v3.6.0/'],
  ['v3.5.11', '/v3.5.11/'],
  ['v3.5.8', '/v3.5.8/home/welcome'],
  ['v3.4.10', '/v3.4.10/home/welcome'],
];

const legacyManualRedirects = [
  { from: '/ECN-Viewer/', to: '/get-started/edgeops-console' },
  { from: '/edgeops-console', to: '/get-started/edgeops-console' },
  { from: '/agent-management', to: '/guides/nodes' },
  { from: '/agent-management/introduction', to: '/guides/nodes' },
  {
    from: '/agent-management/agent-configuration',
    to: '/guides/nodes/configuration-updates',
  },
  { from: '/agent-management/attach-detach', to: '/guides/nodes/attach-detach' },
  {
    from: '/agent-management/docker-image-pruning',
    to: '/guides/nodes/image-pruning',
  },
  {
    from: '/agent-management/upgrade-rollback',
    to: '/guides/nodes/upgrade-rollback',
  },
  { from: '/agent-management/volumes', to: '/guides/nodes/volume-distribution' },
  { from: '/reference-agent', to: '/reference/edgelet' },
  { from: '/reference-agent/overview', to: '/reference/edgelet' },
] as const;

const v39SectionRedirects = [
  { from: '/getting-started/welcome', to: '/get-started/welcome' },
  { from: '/getting-started/core-concepts', to: '/get-started/welcome' },
  { from: '/getting-started/architecture', to: '/get-started/welcome' },
  { from: '/getting-started/quick-start-local', to: '/get-started/quick-start-local' },
  { from: '/potctl/introduction', to: '/get-started/cli/introduction' },
  { from: '/potctl/download', to: '/get-started/cli/introduction' },
  { from: '/potctl/getting-familiar', to: '/guides/potctl/getting-familiar' },
  { from: '/potctl/resource-management', to: '/guides/potctl/resource-management' },
  { from: '/potctl/connect-disconnect', to: '/guides/potctl/connect-disconnect' },
  { from: '/platform-deployment', to: '/guides/deploy' },
  { from: '/platform-deployment/introduction', to: '/guides/deploy' },
  { from: '/platform-deployment/embedded-oidc', to: '/guides/deploy/embedded-oidc' },
  { from: '/platform-deployment/external-oidc', to: '/guides/deploy/external-oidc' },
  {
    from: '/platform-deployment/external-oidc-providers',
    to: '/guides/deploy/external-oidc-providers',
  },
  { from: '/platform-deployment/prepare-your-network', to: '/guides/deploy/prepare-your-network' },
  {
    from: '/platform-deployment/prepare-your-remote-hosts',
    to: '/guides/deploy/prepare-your-remote-hosts',
  },
  { from: '/platform-deployment/remote-control-plane', to: '/guides/deploy/remote-control-plane' },
  {
    from: '/platform-deployment/kubernetes-prepare-cluster',
    to: '/guides/deploy/kubernetes-prepare-cluster',
  },
  { from: '/platform-deployment/database', to: '/guides/deploy/external-database' },
  { from: '/platform-deployment/kubernetes-potctl', to: '/guides/deploy/kubernetes-potctl' },
  { from: '/platform-deployment/kubernetes-helm', to: '/guides/deploy/kubernetes-helm' },
  { from: '/platform-deployment/setup-your-agents', to: '/guides/nodes/add-edgelet-nodes' },
  { from: '/platform-deployment/airgap-deployment', to: '/guides/deploy/air-gapped' },
  { from: '/edgelet-management/introduction', to: '/guides/nodes' },
  {
    from: '/edgelet-management/configuration-updates',
    to: '/guides/nodes/configuration-updates',
  },
  { from: '/edgelet-management/edgeguard', to: '/guides/nodes/edgeguard' },
  { from: '/edgelet-management/attach-detach', to: '/guides/nodes/attach-detach' },
  {
    from: '/edgelet-management/volume-distribution',
    to: '/guides/nodes/volume-distribution',
  },
  { from: '/edgelet-management/image-pruning', to: '/guides/nodes/image-pruning' },
  { from: '/edgelet-management/upgrade-rollback', to: '/guides/nodes/upgrade-rollback' },
  { from: '/edgelet-management/reconcile', to: '/guides/nodes/reconcile' },
  { from: '/edgelet-management/debugging', to: '/guides/operate/debug-a-node' },
  { from: '/applications', to: '/guides/workloads' },
  { from: '/applications/introduction', to: '/guides/workloads' },
  { from: '/applications/application-templates', to: '/guides/workloads/templates' },
  {
    from: '/applications/microservice-lifecycle-management',
    to: '/guides/workloads/applications',
  },
  { from: '/applications/microservice-logs', to: '/guides/workloads/applications' },
  { from: '/applications/microservice-move-rename', to: '/guides/workloads/applications' },
  {
    from: '/applications/microservice-registry-catalog',
    to: '/guides/workloads/registries',
  },
  { from: '/edgeops-console/introduction', to: '/get-started/edgeops-console' },
  { from: '/edgeops-console/features', to: '/get-started/edgeops-console' },
  { from: '/edgeops-console/configuration', to: '/get-started/edgeops-console/hosting' },
  { from: '/home/whats-new', to: '/release-notes/whats-new' },
  { from: '/upgrading-to-v3-9', to: '/release-notes/upgrading-to-v3-9' },
  { from: '/migrating-to-v3-8', to: '/release-notes/migrating-to-v3-8' },
  { from: '/learn/platform/control-plane', to: '/learn/control-plane' },
  { from: '/learn/platform/control-plane-kubernetes-guide', to: '/learn/control-plane/kubernetes' },
  { from: '/learn/platform/control-plane-kubernetes-schema', to: '/reference/yaml/kubernetes-control-plane' },
  { from: '/learn/platform/control-plane-crd', to: '/reference/operator/controlplane-crd' },
  { from: '/learn/platform/control-plane-remote-guide', to: '/learn/control-plane/remote' },
  { from: '/learn/platform/control-plane-remote-schema', to: '/reference/yaml/remote-control-plane' },
  { from: '/learn/platform/control-plane-remote-ha', to: '/learn/control-plane/remote-ha' },
  {
    from: '/learn/platform/control-plane-controller-add-on',
    to: '/learn/control-plane/remote-ha',
  },
  { from: '/learn/platform/control-plane-local-guide', to: '/learn/control-plane/local' },
  { from: '/learn/platform/control-plane-local-schema', to: '/reference/yaml/local-control-plane' },
  { from: '/learn/operate/control-plane', to: '/learn/control-plane' },
  { from: '/learn/nodes/edgelet-nodes', to: '/learn/edgelet-nodes' },
  { from: '/learn/operate/nodes', to: '/learn/edgelet-nodes' },
  { from: '/edgelet/introduction', to: '/reference/edgelet' },
  { from: '/edgelet/architecture', to: '/reference/edgelet/architecture' },
  { from: '/edgelet/installation', to: '/reference/edgelet/installation' },
  { from: '/edgelet/deployment', to: '/reference/edgelet/deployment' },
  { from: '/edgelet/configuration', to: '/reference/edgelet/config' },
  { from: '/edgelet/configuration-reference', to: '/reference/edgelet/config' },
  { from: '/edgelet/troubleshooting', to: '/reference/edgelet/troubleshooting' },
  { from: '/edgelet/deploy-manifests', to: '/reference/edgelet/manifest-reference' },
  { from: '/edgelet/container-engines', to: '/reference/edgelet/container-engine' },
  { from: '/edgelet/wasm-runtime', to: '/reference/edgelet/container-engine' },
  { from: '/edgelet/dns', to: '/reference/edgelet/dns' },
  { from: '/edgelet/volumes', to: '/reference/edgelet/volumes' },
  { from: '/edgelet/workload-continuity', to: '/reference/edgelet/workload-continuity' },
  { from: '/edgelet/control-plane', to: '/reference/edgelet/control-plane' },
  { from: '/edgelet/control-plane-microservice', to: '/reference/edgelet/control-plane' },
  { from: '/edgelet/exec-sessions', to: '/reference/edgelet/exec-sessions' },
  { from: '/edgelet/persistence', to: '/reference/edgelet/persistence' },
  { from: '/edgelet/logging', to: '/reference/edgelet/logging' },
  { from: '/edgelet/edgelet-api', to: '/reference/edgelet/edgelet-api-v1' },
  { from: '/learn/workloads/overview', to: '/learn/workloads' },
  { from: '/learn/operate/workloads', to: '/learn/workloads' },
  { from: '/learn/config/application-templates', to: '/learn/workloads/application-templates' },
  { from: '/learn/config/microservice-templates', to: '/learn/workloads/microservice-templates' },
  { from: '/learn/operate/config', to: '/learn/config' },
  { from: '/learn/operate/network', to: '/learn/network' },
  { from: '/learn/message-bus/overview', to: '/learn/message-bus' },
  { from: '/learn/operate/message-bus', to: '/learn/message-bus' },
  { from: '/learn/access-control/nats-account-rules', to: '/learn/message-bus/account-rules' },
  { from: '/learn/access-control/nats-user-rules', to: '/learn/message-bus/user-rules' },
  { from: '/learn/operate/access-control', to: '/learn/access-control' },
  { from: '/platform-components', to: '/learn/platform-components' },
  { from: '/platform-components/operator', to: '/reference/operator/' },
  { from: '/learn/platform-components/operator', to: '/reference/operator/' },
  { from: '/learn/control-plane/kubernetes-crd', to: '/reference/operator/controlplane-crd' },
  { from: '/learn/platform-components/operator/how-it-works', to: '/reference/operator/how-it-works' },
  { from: '/learn/platform-components/operator/controlplane-crd', to: '/reference/operator/controlplane-crd' },
  { from: '/learn/platform-components/operator/router-and-nats', to: '/reference/operator/router-and-nats' },
  { from: '/learn/security/control-plane-kubernetes-operator', to: '/reference/operator/securing-cluster' },
  { from: '/platform-components/router', to: '/reference/router' },
  { from: '/platform-components/nats-server', to: '/reference/nats-server' },
  { from: '/platform-components/sdk', to: '/reference/go-sdk/' },
  { from: '/platform-components/sdk/client', to: '/reference/go-sdk/client/' },
  { from: '/platform-components/sdk/microservices', to: '/reference/go-sdk/microservices/' },
  { from: '/platform-components/sdk/apps', to: '/reference/go-sdk/apps/' },
  // The old developing-microservices pages were removed (D8.4); the Go SDK reference replaces them.
  { from: '/developing-microservices/overview', to: '/reference/go-sdk/' },
  { from: '/developing-microservices/sdk', to: '/reference/go-sdk/' },
  // Go SDK pages moved to the reference imported from Datasance/iofog-go-sdk (Phase 8, D8.3).
  { from: '/learn/platform-components/sdk', to: '/reference/go-sdk/' },
  { from: '/learn/platform-components/sdk/overview', to: '/reference/go-sdk/' },
  { from: '/learn/platform-components/sdk/getting-started', to: '/reference/go-sdk/getting-started/' },
  { from: '/learn/platform-components/sdk/packages', to: '/reference/go-sdk/packages/' },
  { from: '/learn/platform-components/sdk/security', to: '/reference/go-sdk/security/' },
  { from: '/learn/platform-components/sdk/messaging', to: '/reference/go-sdk/messaging/' },
  { from: '/learn/platform-components/sdk/controller-client', to: '/reference/go-sdk/controller-client/' },
  { from: '/learn/platform-components/sdk/deploy-yaml', to: '/reference/go-sdk/deploy-yaml/' },
  { from: '/learn/platform-components/sdk/edge-microservice', to: '/reference/go-sdk/edge-microservice/' },
  { from: '/learn/platform-components/sdk/exec-and-logs', to: '/reference/go-sdk/exec-and-logs/' },
  { from: '/learn/platform-components/sdk/fleet-resources', to: '/reference/go-sdk/fleet-resources/' },
  { from: '/learn/platform-components/sdk/client', to: '/reference/go-sdk/client/' },
  { from: '/learn/platform-components/sdk/microservices', to: '/reference/go-sdk/microservices/' },
  { from: '/learn/platform-components/sdk/apps', to: '/reference/go-sdk/apps/' },
  { from: '/learn/platform-components/sdk/nats', to: '/reference/go-sdk/nats/' },
  { from: '/learn/platform-components/sdk/kubernetes', to: '/reference/go-sdk/kubernetes/' },
  { from: '/learn/platform-components/sdk/codes', to: '/reference/go-sdk/codes/' },
  { from: '/learn/platform-components/sdk/errors', to: '/reference/go-sdk/errors/' },
] as const;

const tutorialRedirects = [
  { from: '/tutorials/acme-smart-plant/runbook', to: '/tutorials/acme-smart-plant' },
  { from: '/tutorials/acme-smart-plant/step-01-nats-user-rules', to: '/tutorials/acme-smart-plant/plant-user-rules' },
  { from: '/tutorials/acme-smart-plant/step-02-nats-account-export', to: '/tutorials/acme-smart-plant/account-export' },
  {
    from: '/tutorials/acme-smart-plant/step-03-application-production-monitoring',
    to: '/tutorials/acme-smart-plant/production-monitoring',
  },
  { from: '/tutorials/acme-smart-plant/step-04-copy-account-key', to: '/tutorials/acme-smart-plant/account-public-key' },
  { from: '/tutorials/acme-smart-plant/step-05-nats-account-import', to: '/tutorials/acme-smart-plant/account-import' },
  { from: '/tutorials/acme-smart-plant/step-06-service-diagnostic', to: '/tutorials/acme-smart-plant/diagnostic-service' },
  {
    from: '/tutorials/acme-smart-plant/step-07-note-bridge-port',
    to: '/tutorials/acme-smart-plant/diagnostic-bridge-port',
  },
  {
    from: '/tutorials/acme-smart-plant/step-08-application-operations-center',
    to: '/tutorials/acme-smart-plant/operations-center',
  },
  {
    from: '/tutorials/acme-smart-plant/step-09-service-alert-dashboard',
    to: '/tutorials/acme-smart-plant/alert-dashboard-service',
  },
  {
    from: '/tutorials/acme-smart-plant/step-11-nats-user-rules-vision',
    to: '/tutorials/edge-ai-wafer-defect/vision-user-rules',
  },
  {
    from: '/tutorials/acme-smart-plant/step-12-nats-account-vision',
    to: '/tutorials/edge-ai-wafer-defect/vision-account',
  },
  {
    from: '/tutorials/acme-smart-plant/step-13-application-vision-inspection',
    to: '/tutorials/edge-ai-wafer-defect/vision-inspection',
  },
  { from: '/tutorials/acme-smart-plant/step-14-service-snapshot', to: '/tutorials/edge-ai-wafer-defect/snapshot-service' },
  { from: '/tutorials/acme-smart-plant/step-15-snapshot-verify', to: '/tutorials/acme-smart-plant/fab-gallery-link' },
  { from: '/tutorials/edge-ai-wafer-defect/step-01-oci-registry', to: '/tutorials/edge-ai-wafer-defect/oci-registry' },
  {
    from: '/tutorials/edge-ai-wafer-defect/step-02-fleet-model-wafer-defect',
    to: '/tutorials/edge-ai-wafer-defect/wafer-defect-model',
  },
  {
    from: '/tutorials/edge-ai-wafer-defect/step-03-attach-model-edge-c',
    to: '/tutorials/edge-ai-wafer-defect/vision-inspection',
  },
  {
    from: '/tutorials/edge-ai-wafer-defect/step-04-vision-models-bind',
    to: '/tutorials/edge-ai-wafer-defect/vision-inspection',
  },
] as const;

const learnMigrationRedirects = getLearnMigrationRedirects();
const learnMigrationFrom = new Set(learnMigrationRedirects.map((entry) => entry.from));
const referenceMovedRedirects = toClientRedirects().filter((entry) => !learnMigrationFrom.has(entry.from));

/**
 * The ioFog flavour under /iofog/ is gone (D1). Static hosts serve 404.html for those
 * paths; this script sends the reader to the same page on the Datasance site.
 */
const IOFOG_REDIRECT_SCRIPT = `(function(){var p=location.pathname;if(p!=='/iofog'&&p.indexOf('/iofog/')!==0)return;var n=p.slice(6)||'/';n=n.replace(/iofogctl(?=_|\\/|$)/g,'potctl');location.replace(n+location.search+location.hash);})();`;

const config: Config = {
  headTags: [{ tagName: 'script', attributes: {}, innerHTML: IOFOG_REDIRECT_SCRIPT }],
  // Docusaurus v4 behaviour now, so the v4 upgrade is small (D7).
  future: {
    v4: true,
  },
  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },
  themes: ['@docusaurus/theme-mermaid'],
  title: `${PRODUCT_NAME} Documentation`,
  tagline: SITE_TAGLINE,
  favicon: FAVICON,
  customFields: getSiteCustomFields(),

  // Set the production url of your site here
  url: 'https://docs.datasance.com',
  // Set the /<baseUrl>/ pathname under which your site is served
  // For GitHub pages deployment, it is often '/<projectName>/'
  baseUrl: BASE_PATH,

  // GitHub pages deployment config.
  // If you aren't using GitHub pages, you don't need these.
  organizationName: 'Datasance', // Usually your GitHub org/user name.
  projectName: 'docs.datasance.com', // Usually your repo name.

  onBrokenLinks: 'throw',

  // Even if you don't use internationalization, you can use this field to set
  // useful metadata like html lang. For example, if your site is Chinese, you
  // may want to replace "en" with "zh-Hans".
  i18n: {
    defaultLocale: 'en',
    locales: ['en'],
  },

  plugins: [
    flavorYamlMdxPlugin,
    [
      '@docusaurus/plugin-google-gtag',
      {
        trackingID: 'G-KGPCD08K90',
        anonymizeIP: false,
      },
    ],
    [
      '@docusaurus/plugin-client-redirects',
      {
        redirects: [
          ...legacyManualRedirects,
          ...v39SectionRedirects,
          ...tutorialRedirects,
          ...learnMigrationRedirects,
          ...referenceMovedRedirects,
        ],
        createRedirects(existingPath) {
          return createReferenceRedirects(existingPath);
        },
      },
    ],
  ],

  presets: [
    [
      'classic',
      {
        docs: {
          sidebarPath: './sidebars.ts',
          routeBasePath: '/',
          beforeDefaultRemarkPlugins: [remarkMovedDocLinks],
          remarkPlugins: [remarkFlavorPlaceholders],
          lastVersion: 'current',
          // v3.8.0 and older are the frozen archive (scripts/archive/, D8.1b).
          versions: {
            current: {
              label: DOCS_VERSION_LABEL,
            },
          },
          exclude: ['**/reference/cli/*/md/**', '**/potctl/md/**'],
        },
        blog: false,
        theme: {
          customCss: './src/css/custom.css',
        },
        sitemap: {
          lastmod: 'date',
          changefreq: null,
          priority: null,
          ignorePatterns: SITEMAP_IGNORE_PATTERNS,
          filename: 'sitemap.xml',
          createSitemapItems: async ({ siteConfig, routes, defaultCreateSitemapItems }) => {
            const items = await defaultCreateSitemapItems({ siteConfig, routes });
            return applySitemapPriorities(items, siteConfig.url);
          },
        },
      } satisfies Preset.Options,
    ],
    // Redocusaurus config
    [
      'redocusaurus',
      {
        config: path.join(__dirname, 'redocly.yaml'),
        openapi: {
          path: 'openapi',
          routeBasePath: '/api',
        },
        // Plugin Options for loading OpenAPI files
        specs: [
          {
            spec: 'components/controller/docs/swagger.yaml',
            route: '/api/v3.9.0/controller',
          },
          {
            spec: 'components/controller/docs/swagger.yaml',
            route: '/api/controller',
          },
          {
            spec: 'components/edgelet/docs/edgelet/edgelet-api-v1-openapi.yaml',
            route: '/api/v1.1.0/edgelet',
          },
          {
            spec: 'components/edgelet/docs/edgelet/edgelet-api-v1-openapi.yaml',
            route: '/api/edgelet',
          },
        ],
        // Theme Options for modifying how redoc renders them
        theme: {
          // Change with your site colors
          primaryColor: '#1890ff',
        },
      },
    ] satisfies Redocusaurus.PresetEntry,
  ],

  themeConfig: {
    // Replace with your project's social card
    image: SOCIAL_CARD_IMAGE,
    // SEO Metadata
    metadata: [
      {name: 'keywords', content: SITE_KEYWORDS},
      {name: 'og:type', content: 'website'},
    ],
    tableOfContents: {
      minHeadingLevel: 2,
      maxHeadingLevel: 4,
    },
    algolia: {
      // The application ID provided by Algolia
      appId: 'TELSEYYP4A',

      // Public API key: it is safe to commit it
      apiKey: 'defb41f96bd809c802a7f3533eeb91ef',

      indexName: 'datasance',

      // Optional: see doc section below
      contextualSearch: true,

      // Optional: Specify domains where the navigation should occur through window.location instead on history.push. Useful when our Algolia config crawls multiple documentation sites and we want to navigate with window.location.href to them.
      externalUrlRegex: 'external\\.com|domain\\.com',

      // Optional: Replace parts of the item URLs from Algolia. Useful when using the same search index for multiple deployments using a different baseUrl. You can use regexp or string in the `from` param. For example: localhost:3000 vs myCompany.com/docs
      replaceSearchResultPathname: {
        from: '//', // or as RegExp: /\/docs\//
        to: '/',
      },

      // Optional: Algolia search parameters
      searchParameters: {},

      // Optional: path for search page that enabled by default (`false` to disable it)
      searchPagePath: 'search',

      // Optional: whether the insights feature is enabled or not on Docsearch (`false` by default)
      insights: false,

      //... other Algolia params
    },
    navbar: {
      title: '',
      logo: {
        alt: PRODUCT_NAME,
        src: NAVBAR_LOGO.src,
        srcDark: NAVBAR_LOGO.srcDark,
        href: BASE_PATH,
        width: 120,
        height: 32,
      },
      items: [
        {
          type: 'custom-docSidebar',
          sidebarId: 'getStartedSidebar',
          position: 'left',
          label: 'Get started',
          href: '/get-started/welcome',
        },
        {
          type: 'custom-docSidebar',
          sidebarId: 'learnSidebar',
          position: 'left',
          label: 'Learn',
          href: '/learn',
        },
        {
          type: 'custom-docSidebar',
          sidebarId: 'guidesSidebar',
          position: 'left',
          label: 'Guides',
          href: '/guides/deploy',
        },
        {
          type: 'custom-docSidebar',
          sidebarId: 'tutorialsSidebar',
          position: 'left',
          label: 'Tutorials',
          href: '/tutorials',
        },
        {
          type: 'custom-docSidebar',
          sidebarId: 'referenceSidebar',
          position: 'left',
          label: 'Reference',
          href: '/reference',
        },
        {
          type: 'custom-docSidebar',
          sidebarId: 'releaseNotesSidebar',
          position: 'left',
          label: 'Release notes',
          href: '/release-notes',
        },
        {
          type: 'custom-apiDropdown',
          position: 'left',
          label: 'API',
        },
        {
          type: 'docsVersionDropdown',
          position: 'right',
          // Archived versions are static files, so they load as full pages.
          dropdownItemsAfter: ARCHIVED_VERSIONS.map(([label, start]) => ({
            href: `pathname://${start}`,
            label: `${label} (archive)`,
          })),
        },
        {
          href: GITHUB_ORG_URL,
          label: 'GitHub',
          position: 'right',
        },
        ...(SHOW_LINKEDIN
          ? [
              {
                href: LINKEDIN_URL,
                label: 'LinkedIn',
                position: 'right' as const,
              },
            ]
          : []),
        ...(SHOW_TRIAL_CTA
          ? [
              {
                href: TRIAL_URL,
                label: 'Trial Request',
                position: 'right' as const,
                className: 'button button--primary button--small',
              },
            ]
          : []),
      ],
    },
    footer: {
      style: 'dark',
      links: [
        {
          title: 'Documentation',
          items: [
            { label: 'Get started', to: '/get-started/welcome' },
            { label: 'Learn', to: '/learn' },
            { label: 'Guides', to: '/guides/deploy' },
            { label: 'Tutorials', to: '/tutorials' },
            { label: 'Reference', to: '/reference' },
            { label: 'Release notes', to: '/release-notes' },
            { label: 'Controller API', to: '/api/v3.9.0/controller' },
            { label: 'Edgelet API', to: '/api/v1.1.0/edgelet' },
          ],
        },
        {
          title: 'Community',
          items: [
            {
              label: 'Eclipse ioFog Community',
              href: 'https://iofog.org/community.html/',
            },
            {
              label: 'Visit the ioFog Discussion Forum',
              href: 'https://discuss.iofog.org/',
            },
            {
              label: 'Eclipse ioFog Slack',
              href: 'https://iofog.slack.com/join/shared_invite/enQtNTQxMDczNjE0Mjc5LTRhMTE2YjgwNmRhOTg5ZmI3MGQ5OGM0N2E1MDg0OTJmMWYxZTgxZjE2MjA3NzY2MTFlZmEyYzc3OGQ5NmM4ZjI',
            },
          ],
        },
        {
          title: 'More',
          items: [
            {
              label: 'GitHub',
              href: GITHUB_ORG_URL,
            },
            ...(SHOW_LINKEDIN
              ? [
                  {
                    label: 'LinkedIn',
                    href: LINKEDIN_URL,
                  },
                ]
              : []),
            ...(SHOW_TRIAL_CTA
              ? [
                  {
                    label: 'Trial request',
                    href: TRIAL_URL,
                  },
                ]
              : []),
          ],
        },
      ],
      copyright: FOOTER_COPYRIGHT,
    },
    prism: {
      additionalLanguages: ['yaml'],
      theme: prismThemes.github,
      darkTheme: prismThemes.oneDark,
    },
  } satisfies Preset.ThemeConfig,
};

export default config;
