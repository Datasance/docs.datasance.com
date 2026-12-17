// The visitor's cookie choices on docs.datasance.com. Plain browser storage, no
// library. A copy of Datasance/datasance.com lib/consent.ts (W2.5) at develop
// 09b9492, kept in step by hand: same storage key, same stored format, same
// 12-month expiry, so both sites read a choice the same way.
//
// localStorage belongs to one origin, so docs.datasance.com and datasance.com each
// keep their own choice and each ask once (founder, 2026-12-13).
//
// One optional category on the docs: analytics, Google Analytics 4
// (src/consent/ga.ts, src/theme/Root.tsx). The docs have no forms, so the docs
// never offer the website's "forms" category and always store it as false; the
// field stays so the stored format matches the website's.
// Nothing optional loads while the choice is missing (readConsent() === null) or
// analytics is false.
//
// The choice is kept in localStorage, not in a cookie, so it is never sent to a
// server. It lasts 12 months from "at", then counts as no choice, so the banner
// asks again (Legal Project decision log L18). Every change fires a
// "datasance:consent" event on window with the new choice as its detail.

export type Consent = { analytics: boolean; forms: boolean };

type Stored = Consent & { v: 1; at: string };

export const CONSENT_STORAGE_KEY = "datasance-consent";
export const CONSENT_EVENT = "datasance:consent";
/** Fired on window to open the Cookie settings dialog (the footer link sends it). */
export const OPEN_SETTINGS_EVENT = "datasance:cookie-settings";

/** How long a stored choice holds, in months (decision log L18). */
export const CONSENT_MONTHS = 12;

// The last value read, so useSyncExternalStore gets the same object until it
// changes. `expires` is when that value stops counting (ms since epoch).
let cache: { raw: string | null; value: Consent | null; expires: number } = { raw: null, value: null, expires: Infinity };

/** When a choice made at `at` stops counting: the same day and time, 12 months later. */
export function consentExpiry(at: Date): number {
  const end = new Date(at.getTime());
  end.setMonth(end.getMonth() + CONSENT_MONTHS);
  return end.getTime();
}

function parse(raw: string | null): { value: Consent | null; expires: number } {
  const none = { value: null, expires: Infinity };
  if (!raw) return none;
  try {
    const s = JSON.parse(raw) as Partial<Stored>;
    if (s.v !== 1 || typeof s.analytics !== "boolean" || typeof s.forms !== "boolean") return none;
    // No valid time: we can't tell when the 12 months end, so ask again.
    const at = typeof s.at === "string" ? new Date(s.at) : null;
    if (!at || Number.isNaN(at.getTime())) return none;
    return { value: { analytics: s.analytics, forms: s.forms }, expires: consentExpiry(at) };
  } catch {
    return none;
  }
}

/** The stored choice, or null when the visitor has not chosen yet (or storage is blocked). */
export function readConsent(): Consent | null {
  if (typeof window === "undefined") return null;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
  } catch {
    // Storage blocked: treat as no choice, so nothing optional loads.
  }
  if (raw !== cache.raw) cache = { raw, ...parse(raw) };
  // After 12 months the stored choice no longer counts: nothing optional loads
  // and the banner asks again. The next choice overwrites it.
  if (cache.value && Date.now() >= cache.expires) cache = { raw, value: null, expires: Infinity };
  return cache.value;
}

/** Stores the choice and tells the page. */
export function writeConsent(consent: Consent): void {
  const stored: Stored = { v: 1, analytics: consent.analytics, forms: consent.forms, at: new Date().toISOString() };
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(stored));
  } catch {
    // Storage blocked: the choice holds for this page view only.
    cache = { raw: null, value: { analytics: consent.analytics, forms: consent.forms }, expires: Infinity };
  }
  const value = readConsent() ?? { analytics: consent.analytics, forms: consent.forms };
  window.dispatchEvent(new CustomEvent<Consent>(CONSENT_EVENT, { detail: value }));
}

/** For useSyncExternalStore: changes on this page and in other tabs. */
export function subscribeConsent(onChange: () => void): () => void {
  const onStorage = (e: StorageEvent) => {
    if (e.key === CONSENT_STORAGE_KEY) onChange();
  };
  window.addEventListener(CONSENT_EVENT, onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(CONSENT_EVENT, onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function openCookieSettings(): void {
  window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
}
