// Client module (docusaurus.config.ts clientModules): one GA page_view per
// client-side page change, sent only while analytics runs (src/consent/ga.ts).
// The timeout lets Docusaurus set the new page title first, as
// @docusaurus/plugin-google-gtag did.
import type { ClientModule } from "@docusaurus/types";
import { trackPageView } from "./ga";

const module: ClientModule = {
  onRouteDidUpdate({ location, previousLocation }) {
    if (!previousLocation) return;
    if (location.pathname === previousLocation.pathname && location.search === previousLocation.search) return;
    window.setTimeout(trackPageView);
  },
};

export default module;
