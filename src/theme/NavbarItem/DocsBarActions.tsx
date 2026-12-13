import React from 'react';
import {Icon} from '@site/src/components/dds';
import {DOCS_BAR_ACTIONS} from '@site/src/config/site-nav';

// Right end of the docs bar (founder notes 7 and 8, 2026-12-13): the Datasance GitHub
// organization as an icon link, then "Request a trial" as the bar's one button. Both leave
// the docs site, so they are plain links. In the narrow layout Docusaurus shows navbar
// items in its mobile sidebar; there they render as two text links (mobile prop).
export default function DocsBarActions({mobile}: {mobile?: boolean}): React.JSX.Element {
  const {github, trial} = DOCS_BAR_ACTIONS;
  if (mobile) {
    return (
      <>
        <li className="menu__list-item">
          <a className="menu__link" href={github.href}>
            {github.label}
          </a>
        </li>
        <li className="menu__list-item">
          <a className="menu__link" href={trial.href}>
            {trial.label}
          </a>
        </li>
      </>
    );
  }
  return (
    <div className="dx-docs-actions">
      <a className="dx-docs-actions__icon" href={github.href} aria-label={github.label} title={github.label}>
        <Icon name="github" size={20} />
      </a>
      <a className="ds-btn ds-btn--primary dx-docs-actions__trial" href={trial.href}>
        {trial.label}
      </a>
    </div>
  );
}
