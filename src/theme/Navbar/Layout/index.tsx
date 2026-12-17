import React, {type ReactNode} from 'react';
import clsx from 'clsx';
import {ThemeClassNames} from '@docusaurus/theme-common';
import {useNavbarMobileSidebar} from '@docusaurus/theme-common/internal';
import NavbarMobileSidebar from '@theme/Navbar/MobileSidebar';
import SiteHeader from '@site/src/components/site/SiteHeader';

// Swizzled (wrap of theme-classic Navbar/Layout) for decision D8: two rows.
// Row 1 is the datasance.com header (SiteHeader) and scrolls away; row 2 is the
// docs bar (Docusaurus navbar items, search, version, theme) and stays at the top.
// The wrapper is sticky with a negative top equal to row 1's height
// (--dx-site-height in custom.css), so only row 2 sticks; --ifm-navbar-height is
// row 2's height, which the sidebar, table of contents and anchor offsets use.

export default function NavbarLayout({children}: {children: ReactNode}): ReactNode {
  const mobileSidebar = useNavbarMobileSidebar();
  return (
    <header className="dx-header">
      <SiteHeader />
      <nav
        aria-label="Docs"
        className={clsx(ThemeClassNames.layout.navbar.container, 'navbar', 'dx-docs-bar', {
          'navbar-sidebar--show': mobileSidebar.shown,
        })}>
        {children}
        <div role="presentation" className="navbar-sidebar__backdrop" onClick={mobileSidebar.toggle} />
        <NavbarMobileSidebar />
      </nav>
    </header>
  );
}
