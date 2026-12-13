// A copy of Datasance/datasance.com lib/use-consent.ts.
import { useSyncExternalStore } from "react";
import { readConsent, subscribeConsent, type Consent } from "./consent";

/**
 * The visitor's cookie choice: undefined while the page is not hydrated yet (the
 * static HTML never knows it), null when they have not chosen, else the choice.
 */
export function useConsent(): Consent | null | undefined {
  return useSyncExternalStore(subscribeConsent, readConsent, () => undefined);
}
