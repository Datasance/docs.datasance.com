import MDXComponents from '@theme-original/MDXComponents';
import {ChartVersion, EdgeletVersion, PlatformTrain} from '@site/src/components/versions';

/** Version components are global, so any page can use them without an import. */
export default {
  ...MDXComponents,
  PlatformTrain,
  EdgeletVersion,
  ChartVersion,
};
