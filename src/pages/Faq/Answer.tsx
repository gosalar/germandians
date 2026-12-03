import type { ReactNode } from 'react';

import styles from './styles.module.scss';

export default function Answer({ content, children }: { content: ReactNode; children?: ReactNode }) {
  return (
    <div className={styles.answerBlock}>
      {typeof content === 'string' ? <p>{content}</p> : content}
      {children}
    </div>
  );
}
