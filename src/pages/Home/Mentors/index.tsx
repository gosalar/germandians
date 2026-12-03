import { Link } from 'react-router';

import reichstag from '@/assets/images/reichstag.jpg';
import { ROUTES, SECTIONS } from '@/utils/constants';
import { siteConfig } from '@/utils/siteConfig';

import { MENTOR_COPY } from './data';
import styles from './styles.module.scss';

export default function Mentors() {
  return (
    <section id={SECTIONS.mentors} data-screen-label="How we work" className={styles.section}>
      <div className={styles.container}>
        <div className={styles.intro}>
          <div className={styles.introCopy}>
            <h2 className={styles.title}>{MENTOR_COPY.title}</h2>
            <p className={styles.body}>{MENTOR_COPY.intro}</p>
            {siteConfig.showSeatCount ? <p className={styles.seats}>{siteConfig.seatsLeft} places still open</p> : null}
            <Link to={`${ROUTES.about}#about-team`} className={styles.teamLink}>Meet the mentors <span aria-hidden="true">→</span></Link>
          </div>
          <div className={styles.photo}>
            <img
              src={reichstag}
              alt="A student with a backpack looking at the Reichstag building in Berlin"
              loading="lazy"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
