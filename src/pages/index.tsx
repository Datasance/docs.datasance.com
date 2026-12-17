import React from 'react';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import HomepageFeatures from '@site/src/components/HomepageFeatures';
import styles from './index.module.css';

type SiteCustomFields = {
  productName: string;
  siteTagline: string;
};

// Docs home hero in dds (D8): light ground, text left, one primary action.
function HomepageHeader(): React.JSX.Element {
  const {siteConfig} = useDocusaurusContext();
  const fields = siteConfig.customFields as SiteCustomFields;

  return (
    // A section, not a header: the page already has the site header as its banner landmark.
    <section className={styles.hero}>
      <div className={styles.heroInner}>
        <p className="ds-label-sm">Documentation</p>
        <h1 className={styles.heroTitle}>{fields.productName} documentation</h1>
        <p className={styles.heroLead}>{fields.siteTagline}</p>
        <div className={styles.buttons}>
          <Link className="ds-btn ds-btn--primary ds-btn--lg" to="/get-started/welcome">
            Get started
          </Link>
          <Link className="ds-btn ds-btn--secondary ds-btn--lg" to="/learn">
            Learn how PoT works
          </Link>
        </div>
      </div>
    </section>
  );
}

export default function Home(): React.JSX.Element {
  const {siteConfig} = useDocusaurusContext();
  const fields = siteConfig.customFields as SiteCustomFields;

  return (
    <Layout title={`${fields.productName} documentation`} description={fields.siteTagline}>
      <main>
        <HomepageHeader />
        <HomepageFeatures />
      </main>
    </Layout>
  );
}
