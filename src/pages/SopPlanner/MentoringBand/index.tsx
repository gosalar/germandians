import { Button } from '@mantine/core';

import ContentContainer from '@/components/ContentContainer';
import HomeSectionLink from '@/components/HomeSectionLink';
import { DESTINATIONS, SECTIONS, destinationHref, hashLink } from '@/utils/constants';

import { SOP_PLANNER_COPY } from '../data';
import styles from './styles.module.scss';

interface MentoringBandProps {
  facts: readonly string[];
}

export default function MentoringBand({ facts }: MentoringBandProps) {
  return (
    <section aria-labelledby="sop-mentoring-title" className={styles.mentoringSection}>
      <ContentContainer width="wide">
        <div className={styles.mentoringCard}>
          <div className={styles.mentoringCopy}>
            <p className={styles.mentoringKicker}>
              <span lang="de">{SOP_PLANNER_COPY.mentoring.kicker.de}</span>
              <span className={styles.mentoringKickerEn}>
                {SOP_PLANNER_COPY.mentoring.kicker.en}
              </span>
            </p>
            <h2 id="sop-mentoring-title" className={styles.mentoringTitle}>
              {SOP_PLANNER_COPY.mentoring.title}
            </h2>
            <p className={styles.mentoringBody}>{SOP_PLANNER_COPY.mentoring.body}</p>
          </div>

          <div className={styles.mentoringDetails}>
            <ul className={styles.mentoringFacts}>
              {facts.map((fact) => (
                <li key={fact}>
                  <span aria-hidden="true" className={styles.factBullet} />
                  <span>{fact}</span>
                </li>
              ))}
            </ul>
            <div className={styles.mentoringActions}>
              <Button
                component={HomeSectionLink}
                href={destinationHref(DESTINATIONS.profileReview)}
                variant="navy"
                size="lg"
              >
                {SOP_PLANNER_COPY.mentoring.reviewCta}
              </Button>
              <Button
                component={HomeSectionLink}
                href={hashLink(SECTIONS.sop)}
                variant="ring"
                size="lg"
              >
                {SOP_PLANNER_COPY.mentoring.sopSectionCta}
              </Button>
            </div>
          </div>
        </div>
      </ContentContainer>
    </section>
  );
}
