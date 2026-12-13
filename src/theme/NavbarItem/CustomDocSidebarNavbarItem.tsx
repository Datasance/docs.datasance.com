import React from 'react';
import {useActiveDocContext} from '@docusaurus/plugin-content-docs/client';
import DefaultNavbarItem from '@theme/NavbarItem/DefaultNavbarItem';
import type {Props as DocSidebarProps} from '@theme/NavbarItem/DocSidebarNavbarItem';

type Props = DocSidebarProps & {href?: string};

// A doc sidebar link in the docs bar. Text only, as dds top-bar links are (D8); the
// section icons that used to sit next to the labels made the bar overlap at
// 1024-1280 px.
//
// The config gives each item the section's landing page as `href`. Docusaurus renders an
// `href` item as a plain link that is never marked active, so the section the reader is in
// wasn't shown. Here the landing page goes in as `to`, and the item is active (bold, and
// aria-current="page" from the router's NavLink) on every page of its sidebar.
export default function CustomDocSidebarNavbarItem({sidebarId, docsPluginId, href, ...props}: Props): React.JSX.Element {
  const {activeDoc} = useActiveDocContext(docsPluginId);
  return (
    <DefaultNavbarItem
      {...props}
      to={href}
      isActive={() => activeDoc?.sidebar === sidebarId}
    />
  );
}
