/**
 * Old docs.datasance.com paths that have no page or redirect file of their own (Phase 8.5).
 * GitHub Pages has no server redirects, so it serves 404.html for them; a script in the page
 * head (docusaurus.config.ts) runs this function and sends the reader on.
 *
 * - /iofog/<path>: the ioFog flavour is gone (D1). Same page on the Datasance site, with
 *   iofogctl command pages renamed to potctl.
 * - /v3.9.0/, /v3.9.1/, /v3.9.2/ <path>: the live site kept these versions; the archive holds
 *   v3.8.0 and older only (D8.1b). Same page in the current docs.
 *
 * The function is turned into inline script text with toString(), so keep it plain ES5
 * with no outside references. scripts/check-live-urls.js uses it too.
 *
 * @param {string} p location.pathname
 * @returns {string | null} the path to go to, or null to stay
 */
function legacyPathRewrite(p) {
  var n = null;
  if (p === '/iofog' || p.indexOf('/iofog/') === 0) {
    n = (p.slice(6) || '/').replace(/iofogctl(?=_|\/|$)/g, 'potctl');
  }
  var m = (n === null ? p : n).match(/^\/v3\.9\.[0-2](\/.*)?$/);
  if (m) n = m[1] || '/';
  return n;
}

const LEGACY_REDIRECT_SCRIPT = `(function(){var f=${legacyPathRewrite.toString()};var n=f(location.pathname);if(n!==null)location.replace(n+location.search+location.hash);})();`;

module.exports = { legacyPathRewrite, LEGACY_REDIRECT_SCRIPT };
