import React from 'react';
import BaseIcon from './BaseIcon';
import type {IconProps} from './types';

/** A checklist: Guides are one task per page. */
export default function GuidesIcon(props: IconProps): React.JSX.Element {
  return (
    <BaseIcon {...props}>
      <path d="M9 6h11" />
      <path d="M9 12h11" />
      <path d="M9 18h11" />
      <path d="m3 6 1.5 1.5L7 5" />
      <path d="m3 12 1.5 1.5L7 11" />
      <path d="m3 18 1.5 1.5L7 17" />
    </BaseIcon>
  );
}
