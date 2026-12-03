import { Button } from '@mantine/core';
import { Link } from 'react-router';

import { ROUTES } from '@/utils/constants';

import styles from './styles.module.scss';

export default function ToolsInvitation() {
  return (
    <section className={styles.section} aria-labelledby="tools-invitation-heading">
      <div className={styles.inner}>
        <h2 id="tools-invitation-heading">Plan every step yourself, free.</h2>
        <Button component={Link} to={ROUTES.tools} variant="navy-step" size="lg">Explore the free tools</Button>
      </div>
    </section>
  );
}
