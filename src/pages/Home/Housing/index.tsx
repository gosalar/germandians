import { Link } from 'react-router';

import SourceNote from '@/components/SourceNote';
import { SETTLING_IN, SOURCES } from '@/utils/applicationFacts';
import { ARRIVAL_SUPPORT, ROUTES, SECTIONS } from '@/utils/constants';

import { AFTER_POINTS, BEFORE_POINTS, HOUSING_COPY, type HousingPoint } from './data';
import styles from './styles.module.scss';

const HOUSING_SOURCES = [SOURCES.housing, ...SETTLING_IN.sources];

function Points({ points }: { points: readonly HousingPoint[] }) {
  return (
    <ul className={styles.points}>
      {points.map(({ label, text }) => (
        <li key={label}>
          <span className={styles.pointLabel}>{label}</span>
          <span className={styles.pointText}>{text}</span>
        </li>
      ))}
    </ul>
  );
}

export default function Housing() {
  return (
    <section id={SECTIONS.housing} data-screen-label="Housing" className={styles.section}>
      <div className={styles.container}>
        <div className={styles.head}>
          <p className={styles.lede}>{HOUSING_COPY.label}</p>
          <h2 className={styles.title}>{HOUSING_COPY.title}</h2>
        </div>
        <div className={styles.cards}>
          <div data-testid="housing-offer" data-tone="housing" className={styles.card}>
            <h3 className={styles.cardTitle}>{HOUSING_COPY.beforeTitle}</h3>
            <p className={styles.body}>{HOUSING_COPY.before}</p>
            <Points points={BEFORE_POINTS} />
          </div>
          <div data-tone="settling" className={styles.card}>
            <h3 className={styles.cardTitle}>{HOUSING_COPY.afterTitle}</h3>
            <p className={styles.body}>{HOUSING_COPY.after}</p>
            <Points points={AFTER_POINTS} />
            <Link to={ROUTES.arrival} className={styles.checklistLink}>
              {HOUSING_COPY.checklistLink}&nbsp;<span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
        <p className={styles.quote}>
          {ARRIVAL_SUPPORT.availability} {ARRIVAL_SUPPORT.complimentary} {ARRIVAL_SUPPORT.quote}
        </p>
        <div className={styles.sources}>
          <div className={styles.sourcesLabel}>{HOUSING_COPY.sources}</div>
          {HOUSING_SOURCES.map((source) => (
            <SourceNote key={source.url} source={source} />
          ))}
        </div>
      </div>
    </section>
  );
}
