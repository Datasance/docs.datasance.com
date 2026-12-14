import React from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';

/**
 * A dds platform icon (icons/platform, v0.5) at 16 px, the refit for dense docs tables (D8.4b).
 * Light and dark files from static/dds/icons/platform/; CSS shows the one for the current theme.
 * Always next to its glossary name, so the icon is hidden from screen readers.
 * Platform concepts use these icons, never Lucide (dds icons/ui/README.md).
 */
export type PlatformIconName =
  | 'controller'
  | 'edgeops-console'
  | 'edgelet'
  | 'router'
  | 'nats'
  | 'potctl'
  | 'operator'
  | 'onnx-inference-server'
  | 'control-plane'
  | 'edgelet-node'
  | 'application'
  | 'config-map'
  | 'service'
  | 'role'
  | 'certificate'
  | 'system-microservice'
  | 'microservice'
  | 'model-catalog'
  | 'knowledge-catalog'
  | 'model'
  | 'knowledge'
  | 'secret'
  | 'registry'
  | 'volume'
  | 'user'
  | 'system-node'
  | 'kubernetes-cluster';

export default function PlatformIcon({name}: {name: PlatformIconName}): React.JSX.Element {
  const light = useBaseUrl(`/dds/icons/platform/light/16/${name}.svg`);
  const dark = useBaseUrl(`/dds/icons/platform/dark/16/${name}.svg`);
  return (
    <span className="dds-picon" aria-hidden="true">
      <img className="dds-picon__img dds-picon__img--light" src={light} width={16} height={16} alt="" />
      <img className="dds-picon__img dds-picon__img--dark" src={dark} width={16} height={16} alt="" />
    </span>
  );
}
