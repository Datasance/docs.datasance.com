import CodeBlock from '@theme/CodeBlock';
import { substituteFlavorPlaceholders } from '@site/src/utils/substituteFlavorPlaceholders';

type CliBlockProps = {
  children: string;
  title?: string;
};

export default function CliBlock({ children, title }: CliBlockProps): React.JSX.Element {
  return <CodeBlock language="bash" title={title}>{substituteFlavorPlaceholders(children)}</CodeBlock>;
}
