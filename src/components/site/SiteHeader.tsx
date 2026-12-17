import React, {useCallback, useEffect, useId, useRef, useState, type FocusEvent, type KeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {Cairn, Icon} from '@site/src/components/dds';
import {HEADER_ACTIONS, MAIN_NAV, SITE, type SiteLink, type SiteNavItem} from '@site/src/config/site-nav';

// Row 1 of the docs header: the datasance.com header as dds markup (decision D8).
// Same structure and behaviour as the website's components/site/Header.tsx and
// components/ds/Nav.tsx (dds v0.8 top bar, v0.15 dropdown groups, v0.18 group
// label links and hover):
// - from 1280 px: brand, the main links with the Platform, Solutions and Company
//   dropdowns (disclosures, not ARIA menus; one open at a time; Escape, a click
//   outside or focus leaving closes them; with a mouse they also open after the
//   pointer rests about 150 ms and close about 300 ms after it leaves), Get
//   started and Contact us. A group with `href` (Capabilities, By industry) has
//   its name as the link to its page; `after` links (Market context) follow the
//   groups across the full width;
// - below 1280 px: brand and a Menu button that opens a modal <dialog> with every
//   link, as on the website. Tab wraps inside it, Escape closes it, and focus goes
//   back to the Menu button.
// Docs is the current page. Website links are absolute; "/" stays on this site.

function A({href, className, children, current, onClick}: {href: string; className?: string; children: ReactNode; current?: boolean; onClick?: () => void}) {
  const props = {className, onClick, 'aria-current': current ? ('page' as const) : undefined};
  return href.startsWith('/') ? (
    <Link to={href} {...props}>
      {children}
    </Link>
  ) : (
    <a href={href} {...props}>
      {children}
    </a>
  );
}

/** Hover delays (dds v0.18, components/README.md "Open on hover"), as on the website. */
const HOVER_OPEN_MS = 150;
const HOVER_CLOSE_MS = 300;
const FINE_POINTER = '(hover: hover) and (pointer: fine)';

const hasMenu = (l: SiteNavItem) => Boolean(l.children?.length || l.groups?.length || l.after?.length);

function Dropdown({item, open, onOpenChange}: {item: SiteNavItem; open: boolean; onOpenChange: (open: boolean) => void}) {
  const id = useId();
  const itemRef = useRef<HTMLLIElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const children = item.children ?? [];
  const groups = item.groups ?? [];
  const after = item.after ?? [];
  const setApart = children.length > 1 || groups.length > 0;
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Open on hover with a short delay, close a little later (fine pointers only).
  const clearHover = () => {
    if (hoverTimer.current) clearTimeout(hoverTimer.current);
    hoverTimer.current = null;
  };
  useEffect(() => clearHover, []);
  const onPointerEnter = (e: ReactPointerEvent<HTMLLIElement>) => {
    if (e.pointerType !== 'mouse' || !window.matchMedia(FINE_POINTER).matches) return;
    clearHover();
    if (!open) hoverTimer.current = setTimeout(() => onOpenChange(true), HOVER_OPEN_MS);
  };
  const onPointerLeave = (e: ReactPointerEvent<HTMLLIElement>) => {
    if (e.pointerType !== 'mouse' || !window.matchMedia(FINE_POINTER).matches) return;
    clearHover();
    if (open) hoverTimer.current = setTimeout(() => onOpenChange(false), HOVER_CLOSE_MS);
  };

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!itemRef.current?.contains(e.target as Node)) onOpenChange(false);
    };
    document.addEventListener('pointerdown', onPointer);
    return () => document.removeEventListener('pointerdown', onPointer);
  }, [open, onOpenChange]);

  const onKeyDown = (e: KeyboardEvent<HTMLLIElement>) => {
    if (e.key === 'Escape' && open) {
      e.preventDefault();
      onOpenChange(false);
      buttonRef.current?.focus();
    }
  };
  const onBlur = (e: FocusEvent<HTMLLIElement>) => {
    if (open && !itemRef.current?.contains(e.relatedTarget as Node | null)) onOpenChange(false);
  };

  return (
    <li ref={itemRef} className="ds-nav__item" onKeyDown={onKeyDown} onBlur={onBlur} onPointerEnter={onPointerEnter} onPointerLeave={onPointerLeave}>
      <button
        ref={buttonRef}
        type="button"
        className="ds-nav__link"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => {
          clearHover();
          onOpenChange(!open);
        }}>
        {item.label}
        <span className="ds-nav__chevron">
          <Icon name="chevron-down" size={16} />
        </span>
      </button>
      <ul id={id} className={groups.length > 0 ? 'ds-nav__menu ds-nav__menu--groups' : 'ds-nav__menu'} hidden={!open}>
        {children.map((c, i) => (
          <li key={c.href} className={i === 0 && setApart ? 'ds-nav__menu-overview' : undefined}>
            <A href={c.href} onClick={() => onOpenChange(false)}>
              {c.label}
            </A>
          </li>
        ))}
        {groups.map((g, gi) => (
          <li key={g.label} className="ds-nav__group">
            {g.href ? (
              <a id={`${id}-g${gi}`} href={g.href} className="ds-nav__group-label ds-label-sm" onClick={() => onOpenChange(false)}>
                {g.label}
              </a>
            ) : (
              <span id={`${id}-g${gi}`} className="ds-nav__group-label ds-label-sm">
                {g.label}
              </span>
            )}
            <ul aria-labelledby={`${id}-g${gi}`}>
              {g.links.map((c) => (
                <li key={c.href}>
                  <A href={c.href} onClick={() => onOpenChange(false)}>
                    {c.label}
                  </A>
                </li>
              ))}
            </ul>
          </li>
        ))}
        {after.map((c) => (
          <li key={c.href} className={groups.length > 0 ? 'dx-nav-after' : undefined}>
            <A href={c.href} onClick={() => onOpenChange(false)}>
              {c.label}
            </A>
          </li>
        ))}
      </ul>
    </li>
  );
}

function Brand({onClick}: {onClick?: () => void}) {
  return (
    <a href={SITE} className="ds-nav__brand" onClick={onClick}>
      <Cairn />
      Datasance
    </a>
  );
}

function MenuLink({link, onClick}: {link: SiteLink; onClick: () => void}) {
  return (
    <A href={link.href} className="ds-btn ds-btn--ghost ds-btn--lg dx-menu__link" current={link.current} onClick={onClick}>
      {link.label}
    </A>
  );
}

export default function SiteHeader(): React.JSX.Element {
  const [openHref, setOpenHref] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  const actions = [
    {...HEADER_ACTIONS.secondary, cls: 'ds-btn ds-btn--secondary'},
    {...HEADER_ACTIONS.primary, cls: 'ds-btn ds-btn--primary'},
  ];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      closeRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
      if (openerRef.current?.offsetParent !== null) openerRef.current?.focus();
    }
  }, [open]);

  // Close the menu when the window grows to the wide layout, which hides the Menu button.
  useEffect(() => {
    if (!open) return;
    const onResize = () => {
      if (openerRef.current?.offsetParent === null) setOpen(false);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [open]);

  const onKeyDown = (e: KeyboardEvent<HTMLDialogElement>) => {
    if (e.key !== 'Tab' || !dialogRef.current) return;
    const items = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'));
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
    <div className="dx-site">
      <nav className="ds-nav" aria-label="Datasance">
        <div className="ds-nav__inner dx-row">
          <Brand />
          <ul className="ds-nav__links dx-wide">
            {MAIN_NAV.map((l) =>
              hasMenu(l) ? (
                <Dropdown key={l.href} item={l} open={openHref === l.href} onOpenChange={(o) => setOpenHref(o ? l.href : null)} />
              ) : (
                <li key={l.href}>
                  <A href={l.href} className="ds-nav__link" current={l.current}>
                    {l.label}
                  </A>
                </li>
              ),
            )}
          </ul>
          <div className="dx-actions dx-wide">
            {actions.map((a) => (
              <a key={a.href} href={a.href} className={a.cls}>
                {a.label}
              </a>
            ))}
          </div>
          <div className="dx-narrow dx-push">
            <button
              ref={openerRef}
              type="button"
              className="ds-btn ds-btn--ghost"
              aria-haspopup="dialog"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen(true)}>
              <Icon name="menu" size={20} />
              Open menu
            </button>
          </div>
        </div>
      </nav>
      <dialog
        ref={dialogRef}
        id="site-menu"
        aria-label="Datasance menu"
        className="dx-menu"
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClose={() => {
          if (!dialogRef.current?.open) close();
        }}
        onKeyDown={onKeyDown}>
        <div className="ds-nav">
          <div className="ds-nav__inner dx-row">
            <Brand onClick={close} />
            <button ref={closeRef} type="button" className="ds-btn ds-btn--ghost dx-push" onClick={close}>
              <Icon name="x" size={20} />
              Close
            </button>
          </div>
        </div>
        <nav aria-label="Datasance menu" className="dx-menu__body">
          <ul className="dx-menu__list">
            {MAIN_NAV.map((l) =>
              hasMenu(l) ? (
                <li key={l.href} className="dx-menu__section">
                  <h2 id={`site-menu-${l.label.toLowerCase()}`} className="ds-label-sm dx-menu__heading">
                    {l.label}
                  </h2>
                  <ul aria-labelledby={`site-menu-${l.label.toLowerCase()}`} className="dx-menu__list">
                    {(l.children ?? []).map((c) => (
                      <li key={c.href}>
                        <MenuLink link={c} onClick={close} />
                      </li>
                    ))}
                    {(l.groups ?? []).map((g) => {
                      const gid = `site-menu-${l.label.toLowerCase()}-${g.label.toLowerCase().replace(/\s+/g, '-')}`;
                      return (
                        <li key={g.label} className="dx-menu__section">
                          <h3 id={gid} className="ds-label-sm dx-menu__heading">
                            {g.label}
                          </h3>
                          <ul aria-labelledby={gid} className="dx-menu__list">
                            {/* A group with a page of its own lists it first, as "Overview" (website Header.tsx). */}
                            {g.href ? (
                              <li>
                                <MenuLink link={{href: g.href, label: 'Overview'}} onClick={close} />
                              </li>
                            ) : null}
                            {g.links.map((c) => (
                              <li key={c.href}>
                                <MenuLink link={c} onClick={close} />
                              </li>
                            ))}
                          </ul>
                        </li>
                      );
                    })}
                    {(l.after ?? []).map((c) => (
                      <li key={c.href} className="dx-menu__after">
                        <MenuLink link={c} onClick={close} />
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={l.href}>
                  <MenuLink link={l} onClick={close} />
                </li>
              ),
            )}
          </ul>
          <div className="dx-menu__actions">
            {[...actions].reverse().map((a) => (
              <a key={a.href} href={a.href} className={`${a.cls} ds-btn--lg`} onClick={close}>
                {a.label}
              </a>
            ))}
          </div>
        </nav>
      </dialog>
    </div>
  );
}
