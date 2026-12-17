import React, {type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {Cairn, Icon} from '@site/src/components/dds';
import {openCookieSettings} from '@site/src/consent/consent';
import {FOOTER_GROUPS, FOOTER_LEGAL, FOOTER_TAGLINE, SITE, SOCIAL, type SiteLink} from '@site/src/config/site-nav';

// Swizzled (eject of theme-classic Footer) for decision D8: the datasance.com footer
// as dds markup, the same structure as the website's components/site/Footer.tsx.
// Brand column with the footer line and the social marks, four link groups, then
// the copyright line, the legal links and "Cookie settings", which opens the docs'
// cookie settings dialog (src/components/site/CookieConsent.tsx) instead of a page,
// as on the website. The year is the build year.

const LINK = 'ds-link ds-link--quiet dx-footer__link';

function FooterLink({link}: {link: SiteLink}) {
  return link.href.startsWith('/') ? (
    <Link to={link.href} className={LINK}>
      {link.label}
    </Link>
  ) : (
    <a href={link.href} className={LINK}>
      {link.label}
    </a>
  );
}

export default function Footer(): ReactNode {
  const year = new Date().getFullYear();
  return (
    <footer className="dx-footer">
      <div className="dx-footer__inner">
        <div className="dx-footer__top">
          <div className="dx-footer__brand">
            <a href={SITE} className="ds-nav__brand ds-link">
              <Cairn />
              Datasance
            </a>
            <p className="dx-footer__line">{FOOTER_TAGLINE}</p>
            <ul className="dx-footer__social" aria-label="Datasance on social media">
              {SOCIAL.map((s) => (
                <li key={s.href}>
                  <a href={s.href} className="ds-link">
                    <Icon name={s.icon} size={20} label={`Datasance on ${s.name}`} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <nav aria-label="Footer" className="dx-footer__groups">
            {FOOTER_GROUPS.map((group) => (
              <div key={group.label} className="dx-footer__group">
                <h2 className="ds-label-sm">{group.label}</h2>
                <ul>
                  {group.links.map((l) => (
                    <li key={l.href}>
                      <FooterLink link={l} />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>
        <div className="dx-footer__bottom">
          <p>
            © {year} Datasance <span aria-hidden="true">·</span> Istanbul, Turkey
          </p>
          <nav aria-label="Legal">
            <ul>
              {FOOTER_LEGAL.map((l) => (
                <li key={l.href}>
                  <FooterLink link={l} />
                </li>
              ))}
              <li>
                <button type="button" className={LINK} onClick={openCookieSettings}>
                  Cookie settings
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </div>
    </footer>
  );
}
