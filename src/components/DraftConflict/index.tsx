import { Button } from '@mantine/core';

import { DRAFT_CONFLICT_COPY } from './data';
import styles from './styles.module.scss';

interface Props {
  onUseSaved: () => void;
  onKeepMine: () => void;
}

export default function DraftConflict({ onUseSaved, onKeepMine }: Props) {
  return (
    <div className={styles.notice}>
      <p role="alert">{DRAFT_CONFLICT_COPY.message}</p>
      <div className={styles.actions}>
        <Button type="button" variant="outline" size="md" onClick={onUseSaved}>
          {DRAFT_CONFLICT_COPY.useSaved}
        </Button>
        <Button type="button" variant="navy" size="md" onClick={onKeepMine}>
          {DRAFT_CONFLICT_COPY.keepMine}
        </Button>
      </div>
    </div>
  );
}
