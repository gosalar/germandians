import { Button } from '@mantine/core';
import type { RefObject } from 'react';

import DraftConflict from '@/components/DraftConflict';
import InlineConfirm from '@/components/InlineConfirm';

import { BUDGET_COPY } from '../data';
import styles from './styles.module.scss';

interface WorksheetHeaderProps {
  confirmingClear: boolean;
  clearButtonRef: RefObject<HTMLButtonElement | null>;
  cancelClearRef: RefObject<HTMLButtonElement | null>;
  conflict: boolean;
  failed: boolean;
  clearStatusText: string;
  onPrint: () => void;
  onOpenClear: () => void;
  onConfirmClear: () => void;
  onCancelClear: () => void;
  onUseSaved: () => void;
  onKeepMine: () => void;
}

export default function WorksheetHeader({
  confirmingClear,
  clearButtonRef,
  cancelClearRef,
  conflict,
  failed,
  clearStatusText,
  onPrint,
  onOpenClear,
  onConfirmClear,
  onCancelClear,
  onUseSaved,
  onKeepMine,
}: WorksheetHeaderProps) {
  return (
    <div className={styles.worksheetHead}>
      <div className={styles.worksheetTitleRow}>
        <h2 className={styles.worksheetTitle}>
          <span lang="de">{BUDGET_COPY.germanTitle.de}</span>{' '}
          <span className={styles.worksheetSubtitle}>{BUDGET_COPY.germanTitle.en}</span>
        </h2>
        <div className={styles.toolbarActions}>
          <Button type="button" variant="outline" size="md" onClick={onPrint}>
            {BUDGET_COPY.printButton}
          </Button>
          <Button
            ref={clearButtonRef}
            type="button"
            variant="ring"
            size="md"
            aria-expanded={confirmingClear}
            aria-controls="budget-clear-confirm"
            onClick={onOpenClear}
          >
            {BUDGET_COPY.clearButton}
          </Button>
        </div>
      </div>
      {confirmingClear ? (
        <InlineConfirm
          id="budget-clear-confirm"
          layout="stacked"
          prompt={BUDGET_COPY.clearConfirmQuestion}
          confirmLabel={BUDGET_COPY.clearConfirmYes}
          cancelLabel={BUDGET_COPY.clearConfirmCancel}
          cancelRef={cancelClearRef}
          onConfirm={onConfirmClear}
          onCancel={onCancelClear}
        />
      ) : null}
      <p className={styles.storageNote}>{BUDGET_COPY.storageNotice}</p>
      {conflict ? <DraftConflict onUseSaved={onUseSaved} onKeepMine={onKeepMine} /> : null}
      {failed ? (
        <p role="alert" className={styles.storageAlert}>
          {BUDGET_COPY.storageBlocked}
        </p>
      ) : null}
      <p role="status" aria-live="polite" className={styles.clearedStatus}>
        {clearStatusText}
      </p>
    </div>
  );
}
