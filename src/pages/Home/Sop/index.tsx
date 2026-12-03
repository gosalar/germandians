import { Button } from '@mantine/core';
import { Fragment } from 'react';
import { Link } from 'react-router';

import { ROUTES, SECTIONS, SOP_INTRO } from '@/utils/constants';

import { DRAFTS, SOP_COPY, type DraftPart } from './data';
import StampedCards from './StampedCards';
import styles from './styles.module.scss';

/** One draft paragraph, with each marked passage followed by its sticker. */
function Draft({ parts, tone }: { parts: readonly DraftPart[]; tone: 'before' | 'after' }) {
  return (
    <p className={styles.draftText}>
      {parts.map((part, i) =>
        'mark' in part ? (
          <Fragment key={part.mark}>
            <mark className={styles.mark} data-tone={tone}>{part.mark}</mark>{' '}
            <span className={styles.sticker} data-tone={tone} data-tilt={i % 4 === 0 ? 'left' : 'right'}>
              <span className={styles.srOnly}>{SOP_COPY.noteLead}</span>
              {part.note}
            </span>
          </Fragment>
        ) : (
          <Fragment key={part.text}>{part.text}</Fragment>
        ),
      )}
    </p>
  );
}

export default function Sop() {
  return (
    <section id={SECTIONS.sop} data-screen-label="SOP" className={styles.section}>
      <div className={styles.container}>
        <div className={styles.intro}>
          <h2 className={styles.title}>{SOP_COPY.title}</h2>
          <p className={styles.body}>{SOP_COPY.intro}</p>
        </div>

        <div className={styles.example}>
          <div className={styles.exampleHead}>
            <h3 className={styles.subTitle}>{SOP_COPY.exampleTitle}</h3>
            <p className={styles.exampleLabel}>{SOP_COPY.exampleLabel}</p>
          </div>
          <div className={styles.drafts}>
            <div className={styles.genericDraft}>
              <h4 className={styles.draftLabel}>{SOP_COPY.before}</h4>
              <Draft parts={DRAFTS.before} tone="before" />
            </div>
            <div className={styles.rewrittenDraft}>
              <h4 className={styles.draftLabel}>{SOP_COPY.after}</h4>
              <Draft parts={DRAFTS.after} tone="after" />
            </div>
          </div>

          <div className={styles.plannerAction}>
            {/* Who owns the statement and who approves it, in the words shared with "Before you pay anyone". */}
            <p className={styles.ownership}>{SOP_INTRO[1]}</p>
            <Button component={Link} to={ROUTES.sopPlanner} variant="ring-dark" size="lg">
              {SOP_COPY.plannerLink}
            </Button>
          </div>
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
