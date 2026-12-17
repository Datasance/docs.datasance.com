import type {SidebarsConfig} from '@docusaurus/plugin-content-docs';
import {CLI_NAME} from './src/config/distribution';
import {
  buildGetStartedSidebarV39,
  buildGuidesSidebarV39,
  buildLearnSidebarV39,
  buildReferenceSidebarV39,
  buildReleaseNotesSidebarV39,
  buildTutorialsSidebarV39,
} from './sidebarsShared';

const sidebars = {
  getStartedSidebar: buildGetStartedSidebarV39(CLI_NAME),
  learnSidebar: buildLearnSidebarV39(),
  guidesSidebar: buildGuidesSidebarV39(CLI_NAME),
  releaseNotesSidebar: buildReleaseNotesSidebarV39(),
  tutorialsSidebar: buildTutorialsSidebarV39(),
  referenceSidebar: buildReferenceSidebarV39(CLI_NAME, 'potctl'),
} as SidebarsConfig;

export default sidebars;
