import type {ComponentType, ReactNode} from 'react';
import clsx from 'clsx';
import Heading from '@theme/Heading';
import Link from '@docusaurus/Link';
import {BookOpen, GraduationCap, Library, ListChecks, Rocket, ScrollText} from 'lucide-react';
import type {LucideProps} from 'lucide-react';
import styles from './styles.module.css';

type DocSection = {
  title: string;
  Icon: ComponentType<LucideProps>;
  description: ReactNode;
  link: string;
};

const DocSections: DocSection[] = [
  {
    title: 'Get started',
    Icon: Rocket,
    description: (
      <>What PoT is, how to install potctl, and three quick starts that end with a running app.</>
    ),
    link: '/get-started/welcome',
  },
  {
    title: 'Learn',
    Icon: BookOpen,
    description: (
      <>
        How each part works: the control plane, Edgelet nodes, workloads, networking, messaging
        and security.
      </>
    ),
    link: '/learn',
  },
  {
    title: 'Guides',
    Icon: ListChecks,
    description: (
      <>One task per page: production deploys, node upgrades, air-gapped installs and day-2 work.</>
    ),
    link: '/guides/deploy',
  },
  {
    title: 'Tutorials',
    Icon: GraduationCap,
    description: (
      <>Complete scenarios, built step by step from an empty cluster.</>
    ),
    link: '/tutorials',
  },
  {
    title: 'Reference',
    Icon: Library,
    description: (
      <>Every YAML kind, potctl command, API route and component setting.</>
    ),
    link: '/reference',
  },
  {
    title: 'Release notes',
    Icon: ScrollText,
    description: (
      <>What changed in each platform train, and how to upgrade between releases.</>
    ),
    link: '/release-notes',
  },
];

// A section card: dds interactive card (D8). No per-card colours. Section icons are Lucide UI
// icons at 24 px with the dds 1.5 px stroke (icons/ui); doc sections are not platform concepts.
function DocSectionCard({title, Icon, description, link}: DocSection): ReactNode {
  return (
    <div className={clsx('col col--4', styles.docSection)}>
      <Link to={link} className={clsx('ds-card ds-card--interactive', styles.docSectionCard)}>
        <span className={styles.docSectionIcon}>
          <Icon size={24} strokeWidth={1.5} absoluteStrokeWidth aria-hidden="true" />
        </span>
        <Heading as="h3" className="ds-card__title">
          {title}
        </Heading>
        <p className="ds-card__body">{description}</p>
      </Link>
    </div>
  );
}

export default function HomepageFeatures(): ReactNode {
  return (
    <section className={styles.features}>
      <div className={styles.inner}>
        <div className={styles.sectionHeader}>
          <Heading as="h2">Explore the documentation</Heading>
          <p>Start with Get started, then go where your task takes you.</p>
        </div>
        <div className="row">
          {DocSections.map((props, idx) => (
            <DocSectionCard key={idx} {...props} />
          ))}
        </div>
      </div>
    </section>
  );
}
