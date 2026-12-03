import { APPLICANTS } from './data';
import styles from './styles.module.scss';

/** The two outcomes stay visible without animation. */
export default function StampedCards() {
  return (
    <div className={styles.stampCards}>
      {APPLICANTS.map((applicant) => (
        <div key={applicant.tone} className={styles.applicant} data-tone={applicant.tone}>
          <div className={styles.applicantTab}>{applicant.tab}</div>
          <div className={styles.applicantCard}>
            <div className={styles.applicantStats}>
              <div className={styles.applicantCgpa}>{applicant.cgpa}</div>
              <div className={styles.applicantBacklogs}>{applicant.backlogs}</div>
            </div>
            <div className={styles.stamp}>{applicant.verdict}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
