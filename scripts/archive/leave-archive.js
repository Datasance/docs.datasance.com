// Client module for the frozen archive build (D8.1b).
// The archive bundle only knows archived routes. A click on any other same-site
// link (the current docs, unversioned paths in old pages) must load the live page
// from the server, so stop the click before React Router handles it.
const ARCHIVE_ROUTE = /^\/(v3\.[0-9.]+|api\/v3\.8\.0|api\/v1\.0\.0)(\/|$)/;

if (typeof window !== 'undefined') {
  window.addEventListener(
    'click',
    (event) => {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!anchor || anchor.target === '_blank') return;
      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (ARCHIVE_ROUTE.test(url.pathname)) return;
      // Leave the default navigation (a full page load) and keep React Router out of it.
      event.stopImmediatePropagation();
    },
    true,
  );
}
