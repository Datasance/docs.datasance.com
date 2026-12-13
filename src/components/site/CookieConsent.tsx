import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { SITE } from "@site/src/config/site-nav";
import { OPEN_SETTINGS_EVENT, openCookieSettings, writeConsent, type Consent } from "@site/src/consent/consent";
import { useConsent } from "@site/src/consent/use-consent";

// Cookie banner and Cookie settings for docs.datasance.com. Same behaviour, markup
// and dds parts as Datasance/datasance.com components/site/CookieConsent.tsx
// (W2.5), with the website's Tailwind utilities written as dx-consent classes in
// src/css/custom.css.
//
// - The banner shows on every page until the visitor chooses. "Reject" and
//   "Accept analytics" are the same dds button at the same size, so neither is
//   the easy one. Until a choice is made nothing optional loads, and the page
//   stays usable behind the banner.
// - Cookie settings is a modal <dialog>. It opens from the banner and from the
//   "Cookie settings" link in the footer (src/theme/Footer). Tab wraps inside it,
//   Escape closes it, and focus goes back to the control that opened it.
// - The docs have one optional category, Analytics. The website's Forms category
//   (HubSpot forms) does not apply here, so it is not shown and stays false.
//
// Wording: the Legal Project's text, Datasance/datasance.com
// content/legal/consent-text.md, word for word, except the "Strictly necessary"
// line: the website's line names Cloudflare, which the docs' production host
// (GitHub Pages) may not use. The docs line is pending the Legal Project.
// Change wording there first. The links point to the website's cookie policy.

const COOKIE_POLICY = `${SITE}/legal/cookies`;
// Docusaurus' main content wrapper (the skip link's target).
const MAIN_ID = "__docusaurus_skipToContent_fallback";

function focusMain(): void {
  const main = document.getElementById(MAIN_ID);
  if (!main) return;
  if (!main.hasAttribute("tabindex")) main.setAttribute("tabindex", "-1");
  main.focus({ preventScroll: true });
}

export function CookieConsent(): ReactNode {
  const consent = useConsent();
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const open = () => setSettingsOpen(true);
    window.addEventListener(OPEN_SETTINGS_EVENT, open);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, open);
  }, []);

  const choose = (c: Consent) => writeConsent(c);

  return (
    <>
      {consent === null ? <Banner onChoose={choose} /> : null}
      <CookieSettings open={settingsOpen} current={consent ?? null} onClose={() => setSettingsOpen(false)} onSave={choose} />
    </>
  );
}

// The banner is fixed to the bottom of the window. So that it never hides what
// it covers (WCAG 2.2, 2.4.11 Focus Not Obscured), the page gets room for it
// while it is open: scroll padding, so focused elements scroll clear of it, and
// bottom padding on Docusaurus' root element, so the end of the page (the footer
// and its "Cookie settings" link) can scroll above it. <body> is height: 100% in
// Docusaurus, so padding there would not add room after the content.
function Banner({ onChoose }: { onChoose: (c: Consent) => void }) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const banner = ref.current;
    if (!banner) return;
    const root = document.documentElement;
    const page = document.getElementById("__docusaurus") ?? document.body;
    const fit = () => {
      const h = `${Math.ceil(banner.getBoundingClientRect().height)}px`;
      page.style.paddingBottom = h;
      root.style.scrollPaddingBottom = h;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(banner);
    return () => {
      ro.disconnect();
      page.style.paddingBottom = "";
      root.style.scrollPaddingBottom = "";
    };
  }, []);

  // The banner closes once a choice is made. If focus was on its buttons, move it
  // to the main content, so keyboard and screen reader users are not left on <body>.
  const chooseAndMoveFocus = (c: Consent) => {
    const hadFocus = ref.current?.contains(document.activeElement) ?? false;
    onChoose(c);
    if (hadFocus) focusMain();
  };

  return (
    <section ref={ref} aria-label="Cookie choices" className="dx-consent">
      <div className="dx-consent__inner">
        <p className="dx-consent__text">
          We&apos;d like to use Google Analytics to see which pages help our visitors. It sets cookies only if you accept. If you reject, the
          site works just the same. You can change your mind at any time in Cookie settings.{" "}
          <a className="ds-link" href={COOKIE_POLICY}>
            Cookie policy
          </a>
        </p>
        <div className="dx-consent__actions">
          <button type="button" className="ds-link ds-link--quiet dx-consent__settings" onClick={openCookieSettings}>
            Cookie settings
          </button>
          <button type="button" className="ds-btn ds-btn--secondary ds-btn--lg" onClick={() => chooseAndMoveFocus({ analytics: false, forms: false })}>
            Reject
          </button>
          <button type="button" className="ds-btn ds-btn--secondary ds-btn--lg" onClick={() => chooseAndMoveFocus({ analytics: true, forms: false })}>
            Accept analytics
          </button>
        </div>
      </div>
    </section>
  );
}

type SettingsProps = {
  open: boolean;
  current: Consent | null;
  onClose: () => void;
  onSave: (c: Consent) => void;
};

function CookieSettings({ open, current, onClose, onSave }: SettingsProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const firstRef = useRef<HTMLInputElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const analyticsId = useId();
  // The checkbox starts from the stored choice each time the dialog opens.
  const [analytics, setAnalytics] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setAnalytics(current?.analytics ?? false);
      dialog.showModal();
      firstRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
      // The opener may be gone (the banner closes once a choice is saved).
      if (openerRef.current?.isConnected) openerRef.current.focus();
      else focusMain();
    }
    // `current` is read only when the dialog opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const close = useCallback(() => onClose(), [onClose]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    // The docs offer no forms; keep the website's format with forms off.
    onSave({ analytics, forms: false });
    close();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== "Tab" || !dialogRef.current) return;
    const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>("a[href], input:not([disabled]), button:not([disabled])"));
    if (items.length === 0) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="dx-consent-dialog"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClose={() => {
        if (!dialogRef.current?.open) close();
      }}
      onKeyDown={onKeyDown}
    >
      <form onSubmit={onSubmit} className="dx-consent-dialog__form">
        <h2 id={titleId} className="dx-consent-dialog__title">
          Cookie settings
        </h2>
        <p className="dx-consent-dialog__intro">
          Choose which optional cookies and services we may use. Your choice is kept in this browser, and you can change it here at any time.{" "}
          <a className="ds-link" href={COOKIE_POLICY}>
            Cookie policy
          </a>
        </p>
        {/* Strictly necessary: always on, so a line of text with no switch. */}
        <div className="ds-field">
          <span className="ds-field__label">Strictly necessary</span>
          <span className="ds-field__help">Remembers this choice. It can&apos;t be turned off.</span>
        </div>
        <fieldset className="dx-consent-dialog__group">
          <legend className="dx-sr-only">Optional cookies</legend>
          <div className="dx-consent-dialog__category">
            <span className="dx-consent-dialog__check">
              <input
                ref={firstRef}
                id={analyticsId}
                type="checkbox"
                checked={analytics}
                onChange={(e) => setAnalytics(e.target.checked)}
                aria-describedby={`${analyticsId}-help`}
              />
            </span>
            <div className="ds-field">
              <label className="ds-field__label" htmlFor={analyticsId}>
                Analytics
              </label>
              <span id={`${analyticsId}-help`} className="ds-field__help">
                Google Analytics 4 counts visits and shows which pages are used. It sets cookies and sends data to Google, including in the US.
              </span>
            </div>
          </div>
        </fieldset>
        <div className="dx-consent-dialog__actions">
          <button type="button" className="ds-btn ds-btn--ghost ds-btn--lg" onClick={close}>
            Cancel
          </button>
          <button type="submit" className="ds-btn ds-btn--secondary ds-btn--lg">
            Save choices
          </button>
        </div>
      </form>
    </dialog>
  );
}
