// Frozen archive build (Phase 8, step D8.1b, ruling R1).
// Builds v3.8.0 and older from tag pre-phase8, Datasance flavour only, on the
// toolchain pinned at that tag. The output lives on the orphan `archive` branch
// and is copied into the live build at deploy time; the live build wins on any
// shared path. leave-archive.js makes links that leave the archive load the live
// page from the server instead of routing inside the archive bundle.
import baseConfig from './docusaurus.config';
import path from 'path';
import type { Config } from '@docusaurus/types';

const ARCHIVED = ['v3.8.0', 'v3.7.3', 'v3.7.1', 'v3.7.0', 'v3.6.0', 'v3.5.11', 'v3.5.8', 'v3.4.10'];

const config: Config = { ...baseConfig };
// Old pages link to unversioned paths that only the live site has; leave-archive.js
// sends those clicks to the server.
config.onBrokenLinks = 'warn';
config.clientModules = [...(baseConfig.clientModules ?? []), path.resolve(__dirname, 'leave-archive.js')];

// Keep the flavour plugins; drop client redirects (the live site owns them) and
// Google Analytics: the archive has no cookie banner, so it loads no analytics
// (docs cookie consent, founder 2026-12-13).
const DROPPED_PLUGINS = ['@docusaurus/plugin-client-redirects', '@docusaurus/plugin-google-gtag'];
config.plugins = (baseConfig.plugins ?? []).filter(
  (p) => !(Array.isArray(p) && DROPPED_PLUGINS.includes(p[0] as string)),
);

config.presets = (baseConfig.presets ?? []).map((preset) => {
  if (!Array.isArray(preset)) return preset;
  const [name, opts] = preset as [string, any];
  if (name === 'classic') {
    const docs = { ...opts.docs };
    docs.onlyIncludeVersions = ARCHIVED;
    docs.lastVersion = 'v3.8.0';
    docs.versions = Object.fromEntries(
      ARCHIVED.map((v) => [v, { label: v, path: v, banner: 'unmaintained' as const }]),
    );
    return [name, { ...opts, docs }];
  }
  if (name === 'redocusaurus') {
    const specs = opts.specs.filter((s: { route: string }) =>
      ['/api/v3.8.0/controller', '/api/v1.0.0/edgelet'].includes(s.route),
    );
    return [name, { ...opts, specs }];
  }
  return preset;
});

const theme: any = baseConfig.themeConfig;
config.themeConfig = {
  ...theme,
  announcementBar: {
    id: 'archive',
    content: `You are reading archived documentation. <a href="/">Go to the current docs (v3.9)</a>.`,
    isCloseable: false,
  },
  navbar: {
    ...theme.navbar,
    items: [
      ...theme.navbar.items
        .filter((i: any) => i.type !== 'docsVersionDropdown')
        .map((i: any) => {
          // Section links follow the version being read, not the live paths.
          if (i.type === 'custom-docSidebar') {
            const { href, ...rest } = i;
            return rest;
          }
          if (i.type === 'custom-apiDropdown') {
            return {
              type: 'dropdown',
              position: i.position,
              label: 'API',
              items: [
                { to: '/api/v3.8.0/controller', label: 'Controller API (v3.8.0)' },
                { to: '/api/v1.0.0/edgelet', label: 'Edgelet API (v1.0.0)' },
              ],
            };
          }
          return i;
        }),
      {
        type: 'docsVersionDropdown',
        position: 'right',
        dropdownItemsBefore: [{ to: '/', label: 'v3.9 (current)' }],
      },
    ],
  },
};

export default config;
