import { Button } from '@mantine/core';
import { Link } from 'react-router';

import SourceNote from '@/components/SourceNote';

import { CREDIT_MATCH_COPY } from '../data';
import styles from './styles.module.scss';

export default function SourcesPanel() {
  return (
    <section aria-labelledby="credit-match-sources-heading" className={styles.sourcesSection}>
      <div className={styles.panelHead}>
        <h2 id="credit-match-sources-heading" className={styles.panelTitle}>
          {CREDIT_MATCH_COPY.sourcesSection.heading}
        </h2>
      </div>

      <div className={styles.examplesGrid}>
        <div className={styles.sourceCard}>
          <h3>{CREDIT_MATCH_COPY.sourcesSection.ects.heading}</h3>
          <p>{CREDIT_MATCH_COPY.sourcesSection.ects.body}</p>
          <SourceNote source={CREDIT_MATCH_COPY.sourcesSection.ects.source} />
        </div>

        {CREDIT_MATCH_COPY.sourcesSection.examples.map((example) => (
          <div key={example.id} className={styles.sourceCard}>
            <h3>{example.heading}</h3>
            <p>{example.body}</p>
            <SourceNote source={example.source} />
          </div>
        ))}
      </div>

      <div className={styles.guideCallout}>
        <div className={styles.guideCalloutCopy}>
          <h3>{CREDIT_MATCH_COPY.sourcesSection.guideLink.heading}</h3>
          <p>{CREDIT_MATCH_COPY.sourcesSection.guideLink.body}</p>
        </div>
        <Button
          component={Link}
          to={CREDIT_MATCH_COPY.sourcesSection.guideLink.href}
          variant="navy"
          size="lg"
        >
          {CREDIT_MATCH_COPY.sourcesSection.guideLink.label}
        </Button>
      </div>
    </section>
  );
}
