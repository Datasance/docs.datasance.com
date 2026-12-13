import React, {useEffect, useRef, useState} from 'react';
import useBaseUrl from '@docusaurus/useBaseUrl';
import {DDS_DIAGRAMS, type DdsDiagramId} from '@site/src/config/dds-diagrams';

/**
 * A dds diagram (D8.4b): the light and the dark SVG from static/dds/diagrams/, in the dds figure
 * scroll (components v0.6/v0.7). Both images are in the HTML; CSS shows the one for the current
 * theme, so there is no flash at load and no hydration change. Lazy loading keeps the hidden one
 * from downloading. The figure scrolls sideways when the column is narrower than minWidth, and
 * only then takes a tab stop (dds components/README.md, figure scroll).
 */
export default function DdsDiagram({id}: {id: DdsDiagramId}): React.JSX.Element {
  const d = DDS_DIAGRAMS[id];
  const light = useBaseUrl(`/dds/diagrams/${id}-light.svg`);
  const dark = useBaseUrl(`/dds/diagrams/${id}-dark.svg`);
  const box = useRef<HTMLDivElement>(null);
  const [scrolls, setScrolls] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const check = () => setScrolls(el.scrollWidth > el.clientWidth + 1);
    const ro = new ResizeObserver(check);
    ro.observe(el);
    check();
    return () => ro.disconnect();
  }, []);

  const img = (src: string, theme: 'light' | 'dark') => (
    <img
      className={`dds-diagram__img dds-diagram__img--${theme}`}
      src={src}
      width={d.width}
      height={d.height}
      alt={d.alt}
      loading="lazy"
      decoding="async"
    />
  );

  return (
    <figure className="dds-diagram">
      <div
        ref={box}
        className="ds-figure-scroll"
        style={{'--ds-figure-min-width': d.minWidth} as React.CSSProperties}
        {...(scrolls ? {tabIndex: 0, role: 'group', 'aria-label': `${d.title}, scrolls sideways`} : {})}>
        {img(light, 'light')}
        {img(dark, 'dark')}
      </div>
      <figcaption>
        {d.title}.{' '}
        <a className="dds-diagram__full dds-diagram__full--light" href={light} target="_blank" rel="noopener noreferrer">
          Open full size
        </a>
        <a className="dds-diagram__full dds-diagram__full--dark" href={dark} target="_blank" rel="noopener noreferrer">
          Open full size
        </a>
      </figcaption>
    </figure>
  );
}
