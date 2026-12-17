// Google Analytics 4 with Google Consent Mode on docs.datasance.com. A copy of
// Datasance/datasance.com lib/ga.ts (W2.5) at develop 09b9492, plus
// trackPageView() for Docusaurus' client-side navigation. It replaces
// @docusaurus/plugin-google-gtag, which loaded gtag.js on every page before any
// choice.
//
// Called only after the visitor accepts analytics (src/theme/Root.tsx). Consent
// Mode starts with everything denied; the update then grants analytics_storage
// only. Ads storage, ad user data and ad personalisation stay denied, and Google
// signals and ad personalisation are off in the config.
//
// When the visitor withdraws, GA is switched off for the rest of the page view
// (ga-disable-<id>), consent goes back to denied and the _ga cookies are deleted.
// The next page load does not load gtag.js at all.
//
// One change from the website: the docs' GA cookies are host-only
// (cookie_domain "none"), so they belong to docs.datasance.com alone. The two
// sites keep separate consent choices, so they keep separate GA cookies too: a
// withdrawal on the docs deletes only the docs' cookies and never the website's
// _ga on .datasance.com, and the website's _ga is never reused here.

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    [key: `ga-disable-${string}`]: boolean | undefined;
  }
}

const GTAG_SRC = "https://www.googletagmanager.com/gtag/js";
let loadedId: string | null = null;

function gtag(...args: unknown[]): void {
  window.gtag?.(...args);
}

export function startAnalytics(id: string): void {
  window[`ga-disable-${id}`] = false;
  if (loadedId === id) {
    gtag("consent", "update", { analytics_storage: "granted" });
    return;
  }
  window.dataLayer = window.dataLayer ?? [];
  // gtag.js reads the queue as Arguments objects, so push `arguments`, not an array.
  window.gtag = function gtagQueue() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  gtag("consent", "default", {
    ad_storage: "denied",
    ad_user_data: "denied",
    ad_personalization: "denied",
    analytics_storage: "denied",
  });
  gtag("consent", "update", { analytics_storage: "granted" });
  gtag("js", new Date());
  gtag("config", id, { cookie_domain: "none", allow_google_signals: false, allow_ad_personalization_signals: false });

  const script = document.createElement("script");
  script.async = true;
  script.src = `${GTAG_SRC}?id=${encodeURIComponent(id)}`;
  document.head.appendChild(script);
  loadedId = id;
}

/**
 * Docusaurus changes pages without a page load, so GA's own page_view on config
 * covers only the first page. Sends one for each later page, as
 * @docusaurus/plugin-google-gtag did, and only while analytics runs.
 */
export function trackPageView(): void {
  if (!loadedId || window[`ga-disable-${loadedId}`]) return;
  gtag("event", "page_view", {
    page_title: document.title,
    page_location: window.location.href,
    page_path: window.location.pathname + window.location.search + window.location.hash,
  });
}

export function stopAnalytics(id: string): void {
  window[`ga-disable-${id}`] = true;
  if (loadedId) gtag("consent", "update", { analytics_storage: "denied" });
  deleteGaCookies();
}

// The docs' GA cookies are host-only (cookie_domain "none"), so delete them
// without a domain attribute. Cookies on .datasance.com (the website's) are left alone.
function deleteGaCookies(): void {
  const names = document.cookie
    .split(";")
    .map((c) => c.split("=")[0].trim())
    .filter((n) => n === "_ga" || n.startsWith("_ga_"));
  for (const name of names) document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
}
