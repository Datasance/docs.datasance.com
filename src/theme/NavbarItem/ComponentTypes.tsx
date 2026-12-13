import ComponentTypes from '@theme-original/NavbarItem/ComponentTypes';
import CustomDocSidebarNavbarItem from '@site/src/theme/NavbarItem/CustomDocSidebarNavbarItem';
import ApiNavbarDropdown from '@site/src/theme/NavbarItem/ApiNavbarDropdown';
import DocsBarActions from '@site/src/theme/NavbarItem/DocsBarActions';

export default {
  ...ComponentTypes,
  'custom-docSidebar': CustomDocSidebarNavbarItem,
  'custom-apiDropdown': ApiNavbarDropdown,
  'custom-docsActions': DocsBarActions,
};
