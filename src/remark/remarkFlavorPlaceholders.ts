import type {Root} from 'mdast';
import type {Plugin} from 'unified';
import {visit} from 'unist-util-visit';
import {substituteFlavorPlaceholders} from '../utils/substituteFlavorPlaceholders';

/**
 * Substitute {{...}} placeholders (registry, API version, release versions) in
 * every fenced code block and every inline code span.
 */
const remarkFlavorPlaceholders: Plugin<[], Root> = () => (tree) => {
  visit(tree, ['code', 'inlineCode'], (node) => {
    const n = node as {value: string};
    if (n.value.includes('{{')) {
      n.value = substituteFlavorPlaceholders(n.value);
    }
  });
};

export default remarkFlavorPlaceholders;
