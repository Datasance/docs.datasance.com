// Which GA4 property the docs send to, and where.
//
// Only the production host loads Google Analytics. Previews (Cloudflare Pages,
// *.pages.dev) and local builds have no measurement id, so no request goes to
// Google there whatever the visitor chooses, as on the website's previews.
// A consent test on a preview or local build can set
// window.__DATASANCE_GA_TEST_ID__ to a made-up id to see gtag.js load.

declare global {
  interface Window {
    /** Previews and local builds only: a measurement id a consent test sets. */
    __DATASANCE_GA_TEST_ID__?: string;
  }
}

/** The docs' GA4 property (public id), the one @docusaurus/plugin-google-gtag used. */
export const DOCS_GA_ID = "G-KGPCD08K90";
const PRODUCTION_HOST = "docs.datasance.com";

export function gaMeasurementId(): string | null {
  if (typeof window === "undefined") return null;
  if (window.location.hostname === PRODUCTION_HOST) return DOCS_GA_ID;
  return window.__DATASANCE_GA_TEST_ID__ ?? null;
}
