import type {Root, RootContent} from 'mdast';
import type {Plugin} from 'unified';
import {REFERENCE_PAGE_DIAGRAMS} from '../config/dds-diagrams';

/**
 * dds diagrams on generated reference pages (D8.4b). Component repos keep plain CommonMark
 * (contract v1), so the docs site adds the figure: for a page listed in REFERENCE_PAGE_DIAGRAMS
 * (by slug), a <DdsDiagram id="..."/> goes before the first second-level heading, after the
 * page's introduction. Learning-path pages write <DdsDiagram/> themselves.
 */
const remarkDdsDiagrams: Plugin<[], Root> = () => (tree, file) => {
  const fm = (file.data as {frontMatter?: {slug?: unknown}}).frontMatter;
  if (!fm || typeof fm.slug !== 'string') return;
  const id = REFERENCE_PAGE_DIAGRAMS[fm.slug.replace(/\/$/, '')];
  if (!id) return;
  const figure = {
    type: 'mdxJsxFlowElement',
    name: 'DdsDiagram',
    attributes: [{type: 'mdxJsxAttribute', name: 'id', value: id}],
    children: [],
  } as unknown as RootContent;
  const at = tree.children.findIndex((n) => n.type === 'heading' && n.depth === 2);
  tree.children.splice(at === -1 ? tree.children.length : at, 0, figure);
};

export default remarkDdsDiagrams;
