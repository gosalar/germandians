import { Button } from '@mantine/core';
import { Link } from 'react-router';

import { COMMUNITY, GERMAN_LESSONS, ROUTES, SECTIONS } from '@/utils/constants';

import styles from './styles.module.scss';

const LESSON_TERMS = [GERMAN_LESSONS.languages, GERMAN_LESSONS.charges, GERMAN_LESSONS.certificate];

export default function CommunityIntro() {
  return (
    <div className={styles.block}>
      <div className={styles.cards}>
        <section id={SECTIONS.community} className={styles.card} data-tone="community">
          <h2 className={styles.title}>Our community</h2>
          <p className={styles.body}>{COMMUNITY.description}</p>
          <Button component={Link} to={ROUTES.community} variant="navy" size="lg">Explore the community</Button>
        </section>
        <section id={SECTIONS.learnGerman} className={styles.card}>
          <h2 className={styles.title}>German lessons</h2>
          <p className={styles.body}>Learn with explanations in your own language. {GERMAN_LESSONS.separate}</p>
          <ul className={styles.terms}>
            {LESSON_TERMS.map((term) => <li key={term}>{term}</li>)}
          </ul>
          <Button component={Link} to={ROUTES.learnGerman} variant="navy" size="lg">Explore German lessons</Button>
        </section>
      </div>
    </div>
  );
}
