import type {Root} from 'mdast';
import type {Plugin} from 'unified';
import {visit} from 'unist-util-visit';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const {referenceExact, rewriteCliPrefix} = require('../../scripts/reference-moved-redirects.js') as {
  referenceExact: Record<string, string>;
  rewriteCliPrefix: (normalized: string) => string | undefined;
};
const {getLearnMigrationRedirects} = require('../../scripts/url-migration-redirects.js') as {
  getLearnMigrationRedirects: () => {from: string; to: string}[];
};

/** Moves from scripts/url-migration-map.yaml (phase: migrate), applied after the rules below. */
const MIGRATED: Record<string, string> = Object.fromEntries(
  getLearnMigrationRedirects().map(({from, to}) => [from, to]),
);

function resolveMigrated(pathname: string): string {
  let current = pathname;
  for (let hops = 0; hops < 5; hops += 1) {
    const normalized = current.length > 1 ? current.replace(/\/$/, '') : current;
    const next = MIGRATED[normalized];
    if (!next) {
      return current;
    }
    current = next;
  }
  return current;
}

/**
 * Rewrite links that still use previous Get started, release-notes, and application paths.
 * Version snapshots keep those hrefs on disk. This runs at compile time so
 * absolute links follow the current pages, and the snapshot files stay unchanged.
 */

const EXACT: Record<string, string> = {
  '/potctl/introduction': '/get-started/cli/introduction',
  '/potctl/download': '/get-started/cli/introduction',
  '/potctl/getting-familiar': '/guides/potctl/getting-familiar',
  '/potctl/resource-management': '/guides/potctl/resource-management',
  '/potctl/connect-disconnect': '/guides/potctl/connect-disconnect',
  '/getting-started/welcome': '/get-started/welcome',
  '/getting-started/core-concepts': '/get-started/welcome',
  '/getting-started/architecture': '/get-started/welcome',
  '/getting-started/quick-start-local': '/get-started/quick-start-local',
  '/home/whats-new': '/release-notes/whats-new',
  '/upgrading-to-v3-9': '/release-notes/upgrading-to-v3-9',
  '/migrating-to-v3-8': '/release-notes/migrating-to-v3-8',
  '/applications': '/guides/workloads',
  '/applications/introduction': '/guides/workloads',
  '/applications/applications': '/guides/workloads/applications',
  '/applications/application-templates': '/guides/workloads/templates',
  '/applications/microservice-lifecycle-management': '/guides/workloads/applications',
  '/applications/microservice-logs': '/guides/workloads/applications',
  '/applications/microservice-move-rename': '/guides/workloads/applications',
  '/applications/microservice-registry-catalog': '/guides/workloads/registries',
  '/edgeops-console': '/get-started/edgeops-console',
  '/edgeops-console/introduction': '/get-started/edgeops-console',
  '/edgeops-console/configuration': '/get-started/edgeops-console/hosting',
  '/edgeops-console/features': '/get-started/edgeops-console',
  '/learn/platform/control-plane': '/learn/control-plane',
  '/learn/platform/control-plane-kubernetes-guide': '/learn/control-plane/kubernetes',
  '/learn/platform/control-plane-kubernetes-schema': '/reference/yaml/kubernetes-control-plane',
  '/learn/platform/control-plane-crd': '/reference/operator/controlplane-crd',
  '/learn/platform/control-plane-remote-guide': '/learn/control-plane/remote',
  '/learn/platform/control-plane-remote-schema': '/reference/yaml/remote-control-plane',
  '/learn/platform/control-plane-remote-ha': '/learn/control-plane/remote-ha',
  '/learn/platform/control-plane-controller-add-on': '/learn/control-plane/remote-ha',
  '/learn/control-plane/controller-add-on': '/learn/control-plane/remote-ha',
  '/learn/platform/control-plane-local-guide': '/learn/control-plane/local',
  '/learn/platform/control-plane-local-schema': '/reference/yaml/local-control-plane',
  '/learn/operate/control-plane': '/learn/control-plane',
  '/learn/nodes/edgelet-nodes': '/learn/edgelet-nodes',
  '/learn/operate/nodes': '/learn/edgelet-nodes',
  '/edgelet/introduction': '/reference/edgelet',
  '/edgelet/architecture': '/reference/edgelet/architecture',
  '/edgelet/installation': '/reference/edgelet/installation',
  '/edgelet/deployment': '/reference/edgelet/deployment',
  '/edgelet/configuration': '/reference/edgelet/config',
  '/edgelet/configuration-reference': '/reference/edgelet/config',
  '/edgelet/troubleshooting': '/reference/edgelet/troubleshooting',
  '/edgelet/deploy-manifests': '/reference/edgelet/manifest-reference',
  '/edgelet/container-engines': '/reference/edgelet/container-engine',
  '/edgelet/wasm-runtime': '/reference/edgelet/container-engine',
  '/edgelet/dns': '/reference/edgelet/dns',
  '/edgelet/volumes': '/reference/edgelet/volumes',
  '/edgelet/workload-continuity': '/reference/edgelet/workload-continuity',
  '/edgelet/control-plane': '/reference/edgelet/control-plane',
  '/edgelet/control-plane-microservice': '/reference/edgelet/control-plane',
  '/edgelet/exec-sessions': '/reference/edgelet/exec-sessions',
  '/edgelet/persistence': '/reference/edgelet/persistence',
  '/edgelet/logging': '/reference/edgelet/logging',
  '/edgelet/edgelet-api': '/reference/edgelet/edgelet-api-v1',
  '/learn/workloads/overview': '/learn/workloads',
  '/learn/operate/workloads': '/learn/workloads',
  '/learn/config/application-templates': '/learn/workloads/application-templates',
  '/learn/config/microservice-templates': '/learn/workloads/microservice-templates',
  '/learn/operate/config': '/learn/config',
  '/learn/operate/network': '/learn/network',
  '/learn/message-bus/overview': '/learn/message-bus',
  '/learn/operate/message-bus': '/learn/message-bus',
  '/learn/access-control/nats-account-rules': '/learn/message-bus/account-rules',
  '/learn/access-control/nats-user-rules': '/learn/message-bus/user-rules',
  '/learn/operate/access-control': '/learn/access-control',
  '/platform-components': '/learn/platform-components',
  '/platform-components/operator': '/reference/operator/',
  '/learn/platform-components/operator': '/reference/operator/',
  '/learn/control-plane/kubernetes-crd': '/reference/operator/controlplane-crd',
  '/learn/platform-components/operator/how-it-works': '/reference/operator/how-it-works',
  '/learn/platform-components/operator/controlplane-crd': '/reference/operator/controlplane-crd',
  '/learn/platform-components/operator/router-and-nats': '/reference/operator/router-and-nats',
  '/learn/security/control-plane-kubernetes-operator': '/reference/operator/securing-cluster',
  '/platform-components/router': '/reference/router/',
  '/platform-components/nats-server': '/reference/nats-server/',
  '/learn/platform-components/router': '/reference/router/',
  '/learn/platform-components/nats-server': '/reference/nats-server/',
  '/platform-components/sdk': '/reference/go-sdk/',
  '/platform-components/sdk/client': '/reference/go-sdk/client/',
  '/platform-components/sdk/microservices': '/reference/go-sdk/microservices/',
  '/platform-components/sdk/apps': '/reference/go-sdk/apps/',
  '/learn/platform-components/sdk': '/reference/go-sdk/',
  '/learn/platform-components/sdk/overview': '/reference/go-sdk/',
  '/learn/platform-components/sdk/getting-started': '/reference/go-sdk/getting-started/',
  '/learn/platform-components/sdk/packages': '/reference/go-sdk/packages/',
  '/learn/platform-components/sdk/security': '/reference/go-sdk/security/',
  '/learn/platform-components/sdk/messaging': '/reference/go-sdk/messaging/',
  '/learn/platform-components/sdk/controller-client': '/reference/go-sdk/controller-client/',
  '/learn/platform-components/sdk/deploy-yaml': '/reference/go-sdk/deploy-yaml/',
  '/learn/platform-components/sdk/edge-microservice': '/reference/go-sdk/edge-microservice/',
  '/learn/platform-components/sdk/exec-and-logs': '/reference/go-sdk/exec-and-logs/',
  '/learn/platform-components/sdk/fleet-resources': '/reference/go-sdk/fleet-resources/',
  '/learn/platform-components/sdk/client': '/reference/go-sdk/client/',
  '/learn/platform-components/sdk/microservices': '/reference/go-sdk/microservices/',
  '/learn/platform-components/sdk/apps': '/reference/go-sdk/apps/',
  '/learn/platform-components/sdk/nats': '/reference/go-sdk/nats/',
  '/learn/platform-components/sdk/kubernetes': '/reference/go-sdk/kubernetes/',
  '/learn/platform-components/sdk/codes': '/reference/go-sdk/codes/',
  '/learn/platform-components/sdk/errors': '/reference/go-sdk/errors/',
  '/tutorials/acme-smart-plant/runbook': '/tutorials/acme-smart-plant',
  '/tutorials/acme-smart-plant/step-01-nats-user-rules': '/tutorials/acme-smart-plant/plant-user-rules',
  '/tutorials/acme-smart-plant/step-02-nats-account-export': '/tutorials/acme-smart-plant/account-export',
  '/tutorials/acme-smart-plant/step-03-application-production-monitoring':
    '/tutorials/acme-smart-plant/production-monitoring',
  '/tutorials/acme-smart-plant/step-04-copy-account-key': '/tutorials/acme-smart-plant/account-public-key',
  '/tutorials/acme-smart-plant/step-05-nats-account-import': '/tutorials/acme-smart-plant/account-import',
  '/tutorials/acme-smart-plant/step-06-service-diagnostic': '/tutorials/acme-smart-plant/diagnostic-service',
  '/tutorials/acme-smart-plant/step-07-note-bridge-port': '/tutorials/acme-smart-plant/diagnostic-bridge-port',
  '/tutorials/acme-smart-plant/step-08-application-operations-center': '/tutorials/acme-smart-plant/operations-center',
  '/tutorials/acme-smart-plant/step-09-service-alert-dashboard': '/tutorials/acme-smart-plant/alert-dashboard-service',
  '/tutorials/acme-smart-plant/step-11-nats-user-rules-vision': '/tutorials/edge-ai-wafer-defect/vision-user-rules',
  '/tutorials/acme-smart-plant/step-12-nats-account-vision': '/tutorials/edge-ai-wafer-defect/vision-account',
  '/tutorials/acme-smart-plant/step-13-application-vision-inspection': '/tutorials/edge-ai-wafer-defect/vision-inspection',
  '/tutorials/acme-smart-plant/step-14-service-snapshot': '/tutorials/edge-ai-wafer-defect/snapshot-service',
  '/tutorials/acme-smart-plant/step-15-snapshot-verify': '/tutorials/acme-smart-plant/fab-gallery-link',
  '/tutorials/edge-ai-wafer-defect/step-01-oci-registry': '/tutorials/edge-ai-wafer-defect/oci-registry',
  '/tutorials/edge-ai-wafer-defect/step-02-fleet-model-wafer-defect': '/tutorials/edge-ai-wafer-defect/wafer-defect-model',
  '/tutorials/edge-ai-wafer-defect/step-03-attach-model-edge-c': '/tutorials/edge-ai-wafer-defect/vision-inspection',
  '/tutorials/edge-ai-wafer-defect/step-04-vision-models-bind': '/tutorials/edge-ai-wafer-defect/vision-inspection',
};

/** Legacy console paths. Hashes are kept only when the destination page has that heading. */
const EDGEOPS_LEGACY = new Set([
  '/edgeops-console',
  '/edgeops-console/introduction',
  '/edgeops-console/configuration',
  '/edgeops-console/features',
]);

const DESTINATION_HEADINGS: Record<string, ReadonlySet<string>> = {
  '/get-started/edgeops-console': new Set([
    'sidebar',
    'workbench-tabs',
    'banners',
    'lists',
    'opening-a-detail-panel',
    'detail-panel',
    'header-icons',
    'bottom-drawer',
    'feedback',
  ]),
  '/get-started/edgeops-console/hosting': new Set([
    'public-url-and-listen-port',
    'runtime-controller-configjs',
    'fields-the-console-reads',
    'authentication',
    'tls-and-reverse-proxies',
  ]),
};

function keptHash(nextPath: string, hash: string, legacyPath: string): string {
  if (!EDGEOPS_LEGACY.has(legacyPath)) {
    return hash;
  }
  const id = hash.startsWith('#') ? hash.slice(1) : '';
  if (id && DESTINATION_HEADINGS[nextPath]?.has(id)) {
    return hash;
  }
  return '';
}

function embeddedLegacyPath(pathname: string): string | undefined {
  if (pathname.startsWith('/') || pathname.startsWith('#') || /^[a-z]+:/i.test(pathname)) {
    return undefined;
  }
  const match = pathname.match(
    /(?:^|\/)(yaml-references(?:\/[^?#]*)?|reference-controller(?:\/[^?#]*)?|reference-microservices-catalog(?:\/[^?#]*)?)/,
  );
  if (!match) {
    return undefined;
  }
  return `/${match[1].replace(/\/$/, '')}`;
}

function rewritePathname(pathname: string): string {
  if (pathname.includes('../../platform-deployment/')) {
    return rewritePathname(pathname.replace('../../platform-deployment/', '/guides/deploy'));
  }
  if (pathname.includes('../../applications/')) {
    return rewritePathname(pathname.replace('../../applications/', '/applications/'));
  }


  if (!pathname.startsWith('/') || /^\/v\d+\.\d+/.test(pathname)) {
    const embedded = embeddedLegacyPath(pathname);
    if (embedded) {
      const next = rewritePathname(embedded);
      if (next !== embedded) {
        return next;
      }
    }
    return pathname;
  }

  const normalized = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;

  const cliPrefix = rewriteCliPrefix(normalized);
  if (cliPrefix) {
    return cliPrefix;
  }

  const flavored = normalized;
  if (flavored !== normalized) {
    return flavored;
  }

  if (referenceExact[normalized]) {
    return referenceExact[normalized];
  }

  if (
    normalized === '/platform-deployment/kubernetes-potctl' ||
    normalized.startsWith('/platform-deployment/kubernetes-potctl/')
  ) {
    return `/get-started/deploy/kubernetes-cli${normalized.slice('/platform-deployment/kubernetes-potctl'.length)}`;
  }
  if (
    normalized === '/platform-deployment/setup-your-agents' ||
    normalized.startsWith('/platform-deployment/setup-your-agents/')
  ) {
    return `/get-started/deploy/setup-edgelet-nodes${normalized.slice('/platform-deployment/setup-your-agents'.length)}`;
  }
  if (normalized === '/platform-deployment' || normalized.startsWith('/platform-deployment/')) {
    return `/get-started/deploy${normalized.slice('/platform-deployment'.length)}`;
  }
  if (normalized === '/edgelet-management' || normalized.startsWith('/edgelet-management/')) {
    return `/get-started/edgelet-nodes${normalized.slice('/edgelet-management'.length)}`;
  }

  return EXACT[normalized] ?? pathname;
}

export function rewriteMovedDocHref(url: string): string {
  if (!url || url.startsWith('#') || /^[a-z]+:/i.test(url)) {
    return url;
  }

  const hashAt = url.indexOf('#');
  const hash = hashAt >= 0 ? url.slice(hashAt) : '';
  const beforeHash = hashAt >= 0 ? url.slice(0, hashAt) : url;
  const queryAt = beforeHash.indexOf('?');
  const query = queryAt >= 0 ? beforeHash.slice(queryAt) : '';
  const pathname = queryAt >= 0 ? beforeHash.slice(0, queryAt) : beforeHash;
  const next = pathname.startsWith('/') ? resolveMigrated(rewritePathname(pathname)) : rewritePathname(pathname);
  if (next === pathname) {
    return url;
  }
  const legacyPath = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname;
  return `${next}${query}${keptHash(next, hash, legacyPath)}`;
}

function rewriteHtmlHrefs(value: string): string {
  return value.replace(/href=(["'])([^"']+)\1/g, (full, quote, href) => {
    const next = rewriteMovedDocHref(href);
    return next === href ? full : `href=${quote}${next}${quote}`;
  });
}

const remarkMovedDocLinks: Plugin<[], Root> = () => (tree) => {
  visit(tree, (node) => {
    if ((node.type === 'link' || node.type === 'definition') && 'url' in node && typeof node.url === 'string') {
      node.url = rewriteMovedDocHref(node.url);
      return;
    }
    if (node.type === 'html' && 'value' in node && typeof node.value === 'string') {
      node.value = rewriteHtmlHrefs(node.value);
      return;
    }
    if (node.type !== 'mdxJsxFlowElement' && node.type !== 'mdxJsxTextElement') {
      return;
    }
    const attributes = 'attributes' in node && Array.isArray(node.attributes) ? node.attributes : [];
    for (const attr of attributes) {
      if (!attr || attr.type !== 'mdxJsxAttribute' || attr.name !== 'href') {
        continue;
      }
      if (typeof attr.value === 'string') {
        attr.value = rewriteMovedDocHref(attr.value);
      }
    }
  });
};

export default remarkMovedDocLinks;
