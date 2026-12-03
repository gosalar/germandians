import { Button } from '@mantine/core';
import { Link } from 'react-router';

import { ROUTES, SECTIONS } from '@/utils/constants';

import { SOP_COPY } from './data';
import StampedCards from './StampedCards';
import styles from './styles.module.scss';

export default function Sop() {
  return (
    <section id={SECTIONS.sop} data-screen-label="SOP" className={styles.section}>
      <div className={styles.container}>
        <div className={styles.intro}>
          <h2 className={styles.title}>{SOP_COPY.title}</h2>
          <p className={styles.body}>{SOP_COPY.intro}</p>
        </div>

        <div className={styles.drafts}>
          <div className={styles.genericDraft}>
            <h3 className={styles.draftLabel}>Before</h3>
            <p className={styles.draftText}>{SOP_COPY.before}</p>
          </div>
          <div className={styles.rewrittenDraft}>
            <h3 className={styles.draftLabel}>After</h3>
            <p className={styles.draftText}>{SOP_COPY.after}</p>
          </div>
        </div>

        <div className={styles.plannerAction}>
          <Button component={Link} to={ROUTES.sopPlanner} variant="ring-dark" size="lg">
            {SOP_COPY.plannerLink}
          </Button>
        </div>

        <div className={styles.compare}>
          <div className={styles.compareCopy}>
            <h3 className={styles.subTitle}>{SOP_COPY.caseTitle}</h3>
            <p className={styles.body}>{SOP_COPY.caseBody}</p>
            <p className={styles.body}>{SOP_COPY.caseNote}</p>
          </div>
          <StampedCards />
        </div>
      </div>
    </section>
  );
}
