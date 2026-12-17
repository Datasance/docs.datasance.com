#!/usr/bin/env node
/**
 * Redirect pages whose target is a frozen archive page (D8.1b/D8.1d).
 * plugin-client-redirects only accepts targets the live build contains, so these
 * pages are written after the build. The archive is copied in at deploy time.
 */
const fs = require('fs');
const path = require('path');
const createRedirectPageContent =
  require('@docusaurus/plugin-client-redirects/lib/createRedirectPageContent').default;

const BUILD_DIR = path.resolve(__dirname, '..', process.env.DOCUSAURUS_BUILD_DIR ?? 'build');

/** Legacy v3.7 paths with no current page. */
const ARCHIVE_REDIRECTS = [
  ['/agent-management/edge-resources', '/v3.7.3/agent-management/edge-resources'],
  ['/reference-agent/cli-usage', '/v3.7.3/reference-agent/cli-usage'],
  ['/reference-agent/configuration', '/v3.7.3/reference-agent/configuration'],
  ['/reference-agent/local-api', '/v3.7.3/reference-agent/local-api'],
  ['/reference-agent/agent-logs', '/v3.7.3/reference-agent/agent-logs'],
  ['/platform-deployment/prepare-realm', '/v3.7.3/platform-deployment/prepare-realm'],
  ['/platform-deployment/keycloak-deployment', '/v3.7.3/platform-deployment/keycloak-deployment'],
];

if (!fs.existsSync(BUILD_DIR)) {
  throw new Error(`Missing build dir: ${BUILD_DIR}`);
}
let written = 0;
for (const [from, to] of ARCHIVE_REDIRECTS) {
  const file = path.join(BUILD_DIR, from.replace(/^\//, ''), 'index.html');
  if (fs.existsSync(file)) {
    throw new Error(`write-static-redirects: ${from} is a live page; remove the redirect`);
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, createRedirectPageContent({ toUrl: to }));
  written += 1;
}
console.log(`write-static-redirects: ${written} redirects to archive pages`);
