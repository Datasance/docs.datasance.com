import React, { useEffect, type ReactNode } from "react";
import { CookieConsent } from "@site/src/components/site/CookieConsent";
import { gaMeasurementId } from "@site/src/consent/analytics-id";
import { startAnalytics, stopAnalytics } from "@site/src/consent/ga";
import { useConsent } from "@site/src/consent/use-consent";

// Docusaurus Root (wraps every page, stays mounted across page changes): the
// cookie banner, the Cookie settings dialog and the Analytics loader, as the
// website's app/layout.tsx renders CookieConsent and Analytics.

// Loads GA4 once the visitor accepts analytics and switches it off when they
// withdraw. Same logic as Datasance/datasance.com components/site/Analytics.tsx.
// Before a choice, after "Reject", and on previews (no measurement id), no
// request goes to Google.
function Analytics(): null {
  const consent = useConsent();
  // undefined until hydration has read the stored choice: do nothing yet, or a
  // returning visitor's _ga cookies would be deleted before GA starts again.
  const known = consent !== undefined;
  const analytics = consent?.analytics === true;

  useEffect(() => {
    if (!known) return;
    const id = gaMeasurementId();
    if (!id) return;
    if (analytics) startAnalytics(id);
    else stopAnalytics(id);
  }, [known, analytics]);

  return null;
}

export default function Root({ children }: { children: ReactNode }): ReactNode {
  return (
    <>
      {children}
      <CookieConsent />
      <Analytics />
    </>
  );
}
