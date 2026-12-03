import { Button } from '@mantine/core';
import { Link } from 'react-router';

import { ROUTES, SECTIONS } from '@/utils/constants';

import styles from './styles.module.scss';

export default function CommunityIntro() {
  return (
    <div className={styles.block}>
      <section id={SECTIONS.community} className={styles.card} data-tone="community">
        <h2 className={styles.title}>Community</h2>
        <p className={styles.body}>Our WhatsApp community for Indians in Germany.</p>
        <Button component={Link} to={ROUTES.community} variant="navy" size="lg">Explore the community</Button>
      </section>
      <section id={SECTIONS.learnGerman} className={styles.card}>
        <h2 className={styles.title}>Explore German lessons</h2>
        <p className={styles.body}>Learn with explanations in your own language. Lessons are separate from admissions mentoring.</p>
        <Button component={Link} to={ROUTES.learnGerman} variant="navy" size="lg">Explore German lessons</Button>
      </section>
    </div>
  );
}
