import React from 'react';
import DocSidebarNavbarItem from '@theme/NavbarItem/DocSidebarNavbarItem';
import type {Props} from '@theme/NavbarItem/DocSidebarNavbarItem';

// A doc sidebar link in the docs bar. Text only, as dds top-bar links are (D8); the
// section icons that used to sit next to the labels made the bar overlap at
// 1024-1280 px.
export default function CustomDocSidebarNavbarItem(props: Props): React.JSX.Element {
  return <DocSidebarNavbarItem {...props} type="docSidebar" />;
}
