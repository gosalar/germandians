import { ARRIVAL_SUPPORT, HOUSING_SUPPORT, SECTIONS } from '@/utils/constants';

import { HOUSING_COPY } from './data';
import styles from './styles.module.scss';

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
            <p className={styles.costs}>{HOUSING_SUPPORT.costs}</p>
          </div>
          <div data-tone="settling" className={styles.card}>
            <h3 className={styles.cardTitle}>{HOUSING_COPY.afterTitle}</h3>
            <p className={styles.body}>{HOUSING_COPY.after}</p>
          </div>
        </div>
        <p className={styles.quote}>
          {ARRIVAL_SUPPORT.availability} {ARRIVAL_SUPPORT.complimentary} {ARRIVAL_SUPPORT.quote}
        </p>
      </div>
    </section>
  );
}
