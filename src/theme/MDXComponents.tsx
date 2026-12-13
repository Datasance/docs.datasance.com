import MDXComponents from '@theme-original/MDXComponents';
import {ChartVersion, ComponentVersion, EdgeletVersion, PlatformTrain} from '@site/src/components/versions';
import DdsDiagram from '@site/src/components/dds/DdsDiagram';
import PlatformIcon from '@site/src/components/dds/PlatformIcon';

/**
 * Version components are global, so any page can use them without an import. So are the dds
 * diagram and platform icon (D8.4b); generated reference pages get DdsDiagram from
 * src/remark/remarkDdsDiagrams.ts.
 */
export default {
  ...MDXComponents,
  PlatformTrain,
  ComponentVersion,
  EdgeletVersion,
  ChartVersion,
  DdsDiagram,
  PlatformIcon,
};
