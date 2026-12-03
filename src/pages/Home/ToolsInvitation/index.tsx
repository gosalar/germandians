import { Button } from '@mantine/core';
import { Link } from 'react-router';

import { NO_LOGIN_NEEDED, ROUTES, TOOL_GROUPS } from '@/utils/constants';

import styles from './styles.module.scss';

/** A few tools across the stages, read from the shared list; `/tools` has them all. */
const PREVIEW_LABELS: readonly string[] = ['Requirements checklist', 'Grade check', 'Application plan', 'Arrival checklist'];
const PREVIEW = TOOL_GROUPS.flatMap((group) => group.tools.map((tool) => ({ ...tool, stage: group.label })))
  .filter((tool) => PREVIEW_LABELS.includes(tool.label));

export default function ToolsInvitation() {
  return (
    <section className={styles.section} aria-labelledby="tools-invitation-heading">
      <div className={styles.inner}>
        <div className={styles.head}>
          <h2 id="tools-invitation-heading">Plan every step yourself, free.</h2>
          <p className={styles.lede}>{NO_LOGIN_NEEDED}.</p>
        </div>
        <ul className={styles.tools}>
          {PREVIEW.map((tool) => (
            <li key={tool.href}>
              <Link to={tool.href} className={styles.tool}>
                <span className={styles.stage}>{tool.stage}</span>
                <span className={styles.name}>{tool.label}</span>
                <span className={styles.description}>{tool.description}</span>
              </Link>
            </li>
          ))}
        </ul>
        <Button component={Link} to={ROUTES.tools} variant="navy" size="lg" className={styles.all}>
          See all free tools
        </Button>
      </div>
    </section>
  );
}
