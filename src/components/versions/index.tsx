import {EDGELET_VERSION, OPERATOR_CHART_VERSION, PLATFORM_TRAIN} from '@site/src/config/distribution';

/** Current platform train patch version, such as 3.9.5. Set in src/config/versions.json. */
export function PlatformTrain(): React.JSX.Element {
  return <>{PLATFORM_TRAIN}</>;
}

/** Current Edgelet version, such as 1.1.4. */
export function EdgeletVersion(): React.JSX.Element {
  return <>{EDGELET_VERSION}</>;
}

/** Current operator Helm chart version. */
export function ChartVersion(): React.JSX.Element {
  return <>{OPERATOR_CHART_VERSION}</>;
}
