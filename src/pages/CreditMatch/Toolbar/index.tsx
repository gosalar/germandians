import { Button } from '@mantine/core';
import type { RefObject } from 'react';

import DraftConflict from '@/components/DraftConflict';
import InlineConfirm from '@/components/InlineConfirm';

import { CREDIT_MATCH_COPY } from '../data';
import styles from './styles.module.scss';

interface ToolbarProps {
  announcement: string;
  storageFailed: boolean;
  conflict: boolean;
  confirmingClear: boolean;
  clearButtonRef: RefObject<HTMLButtonElement | null>;
  cancelClearRef: RefObject<HTMLButtonElement | null>;
  onDownloadCsv: () => void;
  onPrint: () => void;
  onOpenClear: () => void;
  onConfirmClear: () => void;
  onCancelClear: () => void;
  onUseSaved: () => void;
  onKeepMine: () => void;
}

export default function Toolbar({
  announcement,
  storageFailed,
  conflict,
  confirmingClear,
  clearButtonRef,
  cancelClearRef,
  onDownloadCsv,
  onPrint,
  onOpenClear,
  onConfirmClear,
  onCancelClear,
  onUseSaved,
  onKeepMine,
}: ToolbarProps) {
  return (
    <>
      <div className={styles.toolbar}>
        <div className={styles.toolbarActions}>
          <Button type="button" variant="navy" size="md" onClick={onDownloadCsv}>
            {CREDIT_MATCH_COPY.toolbar.downloadCsv}
          </Button>
          <Button type="button" variant="outline" size="md" onClick={onPrint}>
            {CREDIT_MATCH_COPY.toolbar.printWorksheet}
          </Button>
          {confirmingClear ? (
            <InlineConfirm
              layout="stacked"
              prompt={CREDIT_MATCH_COPY.toolbar.clearConfirmPrompt}
              confirmLabel={CREDIT_MATCH_COPY.toolbar.clearConfirmYes}
              cancelLabel={CREDIT_MATCH_COPY.toolbar.clearConfirmCancel}
              cancelRef={cancelClearRef}
              onConfirm={onConfirmClear}
              onCancel={onCancelClear}
            />
          ) : (
            <Button
              ref={clearButtonRef}
              type="button"
              variant="ring"
              size="md"
              onClick={onOpenClear}
            >
              {CREDIT_MATCH_COPY.toolbar.clearEntries}
            </Button>
          )}
        </div>
        <div className={styles.toolbarMeta}>
          <p className={styles.storageNote}>{CREDIT_MATCH_COPY.toolbar.storageNote}</p>
          <p role="status" aria-live="polite" className={styles.liveAnnouncement}>
            {announcement}
          </p>
        </div>
      </div>

      {storageFailed ? (
        <p role="alert" className={styles.storageAlert}>
          {CREDIT_MATCH_COPY.toolbar.storageUnavailable}
        </p>
      ) : null}

      {conflict ? <DraftConflict onUseSaved={onUseSaved} onKeepMine={onKeepMine} /> : null}

      <details className={styles.rulesCard}>
        <summary className={styles.rulesTitle}>{CREDIT_MATCH_COPY.rules.heading}</summary>
        <ul className={styles.rulesList}>
          {CREDIT_MATCH_COPY.rules.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </details>
    </>
  );
}
