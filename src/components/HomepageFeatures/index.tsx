import type {ComponentType, CSSProperties, ReactNode} from 'react';
import clsx from 'clsx';
import Heading from '@theme/Heading';
import Link from '@docusaurus/Link';
import {
  RocketIcon,
  LearnIcon,
  GuidesIcon,
  TutorialsIcon,
  ReferenceIcon,
  ReleaseNotesIcon,
} from '@site/src/components/Icons';
import type {IconProps} from '@site/src/components/Icons';
import styles from './styles.module.css';

type DocSection = {
  title: string;
  Icon: ComponentType<IconProps>;
  description: ReactNode;
  link: string;
  accent: string;
};

const DocSections: DocSection[] = [
  {
    title: 'Get started',
    Icon: RocketIcon,
    accent: '#644A92',
    description: (
      <>What PoT is, how to install potctl, and three quick starts that end with a running app.</>
    ),
    link: '/get-started/welcome',
  },
  {
    title: 'Learn',
    Icon: LearnIcon,
    accent: '#6ABEC1',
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
    Icon: GuidesIcon,
    accent: '#3E8E5E',
    description: (
      <>One task per page: production deploys, node upgrades, air-gapped installs and day-2 work.</>
    ),
    link: '/guides/deploy',
  },
  {
    title: 'Tutorials',
    Icon: TutorialsIcon,
    accent: '#E76467',
    description: (
      <>Complete scenarios, built step by step from an empty cluster.</>
    ),
    link: '/tutorials',
  },
  {
    title: 'Reference',
    Icon: ReferenceIcon,
    accent: '#10253D',
    description: (
      <>Every YAML kind, potctl command, API route and component setting.</>
    ),
    link: '/reference',
  },
  {
    title: 'Release notes',
    Icon: ReleaseNotesIcon,
    accent: '#4668fd',
    description: (
      <>What changed in each platform train, and how to upgrade between releases.</>
    ),
    link: '/release-notes',
  },
];

function DocSectionCard({title, Icon, description, link, accent}: DocSection): ReactNode {
  return (
    <div className={clsx('col col--4', styles.docSection)}>
      <Link to={link} className={styles.docSectionLink}>
        <div
          className={styles.docSectionCard}
          style={{['--card-accent' as string]: accent} as CSSProperties}>
          <div className={styles.docSectionIcon}>
            <Icon width={28} height={28} />
          </div>
          <Heading as="h3" className={styles.docSectionTitle}>
            {title}
          </Heading>
          <p className={styles.docSectionDescription}>{description}</p>
          <div className={styles.docSectionArrow}>→</div>
        </div>
      </Link>
    </div>
  );
}

export default function HomepageFeatures(): ReactNode {
  return (
    <section className={styles.features}>
      <div className="container">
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
