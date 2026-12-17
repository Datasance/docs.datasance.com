// The datasance.com header and footer links, for the docs site's copy of the website
// shell (Phase 8 decision D8). Snapshot of Datasance/datasance.com lib/sitemap.ts
// (MAIN_NAV, HEADER_ACTIONS, FOOTER_GROUPS, FOOTER_LEGAL, SOCIAL) at develop eb5a04a,
// with website paths made absolute. When the website menu or footer changes, copy the
// change here in the same week.
//
// Differences from the website, on purpose:
// - "Docs" points to this site's home ("/") and is marked as the current page.
// - The footer's "Cookie settings" opens the docs' own cookie settings dialog
//   (src/theme/Footer, src/components/site/CookieConsent.tsx): the docs keep their
//   own choice, as localStorage can't be shared across subdomains.

export const SITE = 'https://datasance.com';
const s = (path: string) => `${SITE}${path === '/' ? '' : path}`;

export type SiteLink = { href: string; label: string; current?: boolean };
/** A named group in a dropdown (dds v0.15). With `href`, the group name links to the group's own page (dds v0.18). */
export type SiteGroup = { label: string; href?: string; links: readonly SiteLink[] };
/** `after`: links in a dropdown that belong to no group, after the groups. */
export type SiteNavItem = SiteLink & { children?: readonly SiteLink[]; groups?: readonly SiteGroup[]; after?: readonly SiteLink[] };

export const DOCS_HOME = '/';

export const MAIN_NAV: readonly SiteNavItem[] = [
  {
    href: s('/platform'),
    label: 'Platform',
    children: [{ href: s('/platform'), label: 'Overview' }],
    groups: [
      {
        label: 'Capabilities',
        href: s('/platform/capabilities'),
        links: [
          { href: s('/platform/capabilities#infrastructure-flexibility'), label: 'Infrastructure flexibility' },
          { href: s('/platform/capabilities#workload-orchestration'), label: 'Application and workload orchestration' },
          { href: s('/platform/capabilities#identity-and-security'), label: 'Identity and access security' },
          { href: s('/platform/capabilities#connectivity-and-messaging'), label: 'Secure connectivity and messaging' },
        ],
      },
      {
        label: 'Components',
        links: [
          { href: s('/platform/edgelet'), label: 'Edgelet' },
          { href: s('/platform/control-plane'), label: 'Control plane' },
          { href: s('/platform/networking-and-messaging'), label: 'Networking and messaging' },
          { href: s('/platform/security'), label: 'Security' },
        ],
      },
    ],
  },
  { href: s('/edge-ai'), label: 'Edge AI' },
  {
    href: s('/solutions'),
    label: 'Solutions',
    groups: [
      {
        label: 'By industry',
        href: s('/solutions/industries'),
        links: [
          { href: s('/solutions/industries/manufacturing'), label: 'Manufacturing' },
          { href: s('/solutions/industries/transportation-and-mobility'), label: 'Transportation and mobility' },
          { href: s('/solutions/industries/energy-and-utilities'), label: 'Energy and utilities' },
          { href: s('/solutions/industries/smart-cities'), label: 'Smart cities' },
          { href: s('/solutions/industries/retail-and-logistics'), label: 'Retail and logistics' },
        ],
      },
    ],
    after: [{ href: s('/market'), label: 'Market context' }],
  },
  { href: s('/open-source'), label: 'Open source' },
  { href: DOCS_HOME, label: 'Docs', current: true },
  {
    href: s('/company'),
    label: 'Company',
    children: [
      { href: s('/company'), label: 'About' },
      { href: s('/editions'), label: 'Editions and subscription' },
      { href: s('/company/brand'), label: 'Brand and media' },
      { href: s('/contact'), label: 'Contact' },
      { href: s('/trial'), label: 'Trial' },
    ],
  },
];

export const HEADER_ACTIONS = {
  secondary: { href: s('/get-started'), label: 'Get started' },
  primary: { href: s('/contact'), label: 'Contact us' },
} as const;

/**
 * Docs bar only (not on the website header): GitHub and the trial request (founder notes 7
 * and 8, 2026-12-13). The trial label follows the /trial page heading "Request a guided PoT
 * trial" (company-knowledge marketing/messaging.md).
 */
export const DOCS_BAR_ACTIONS = {
  github: { href: 'https://github.com/Datasance', label: 'Datasance on GitHub' },
  trial: { href: s('/trial'), label: 'Request a trial' },
} as const;

export const SOCIAL = [
  { href: 'https://www.linkedin.com/company/datasance', name: 'LinkedIn', icon: 'linkedin' },
  { href: 'https://github.com/Datasance', name: 'GitHub', icon: 'github' },
  { href: 'https://www.youtube.com/@datasance', name: 'YouTube', icon: 'youtube' },
] as const;

export const FOOTER_TAGLINE = 'Run every edge site and device the same way.';

export const FOOTER_GROUPS: readonly SiteGroup[] = [
  {
    label: 'Platform',
    links: [
      { href: s('/platform'), label: 'PoT' },
      { href: s('/platform/capabilities'), label: 'Capabilities' },
      { href: s('/platform/edgelet'), label: 'Edgelet' },
      { href: s('/platform/control-plane'), label: 'Control plane' },
      { href: s('/platform/networking-and-messaging'), label: 'Networking and messaging' },
      { href: s('/platform/security'), label: 'Security' },
      { href: s('/edge-ai'), label: 'Edge AI' },
    ],
  },
  {
    label: 'Solutions',
    links: [
      { href: s('/solutions/industries'), label: 'Industries' },
      { href: s('/market'), label: 'Market context' },
      { href: s('/solutions/industries/manufacturing'), label: 'Manufacturing' },
      { href: s('/solutions/industries/transportation-and-mobility'), label: 'Transportation and mobility' },
      { href: s('/solutions/industries/energy-and-utilities'), label: 'Energy and utilities' },
      { href: s('/solutions/industries/smart-cities'), label: 'Smart cities' },
      { href: s('/solutions/industries/retail-and-logistics'), label: 'Retail and logistics' },
    ],
  },
  {
    label: 'Open source',
    links: [
      { href: s('/open-source'), label: 'Overview' },
      { href: s('/get-started'), label: 'Get started' },
      { href: s('/releases'), label: 'Releases' },
      { href: DOCS_HOME, label: 'Docs' },
      { href: 'https://github.com/Datasance', label: 'GitHub' },
    ],
  },
  {
    label: 'Company',
    links: [
      { href: s('/company'), label: 'About' },
      { href: s('/editions'), label: 'Editions and subscription' },
      { href: s('/contact'), label: 'Contact' },
      { href: s('/trial'), label: 'Trial' },
      { href: s('/company/brand'), label: 'Brand and media' },
      { href: 'https://www.linkedin.com/company/datasance', label: 'LinkedIn' },
    ],
  },
];

export const FOOTER_LEGAL: readonly SiteLink[] = [
  { href: s('/legal/privacy'), label: 'Privacy' },
  { href: s('/legal/cookies'), label: 'Cookies' },
  { href: s('/legal/eula'), label: 'EULA' },
  { href: s('/legal/terms'), label: 'Terms' },
];
