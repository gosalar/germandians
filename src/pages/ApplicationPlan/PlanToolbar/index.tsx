import { Button } from '@mantine/core';
import type { RefObject } from 'react';

import DraftConflict from '@/components/DraftConflict';
import InlineConfirm from '@/components/InlineConfirm';

import { APPLICATION_PLAN_COPY } from '../data';
import styles from './styles.module.scss';

interface PlanToolbarProps {
  failed: boolean;
  discarded: boolean;
  conflict: boolean;
  statusMessage: string;
  confirmingClear: boolean;
  clearButtonRef: RefObject<HTMLButtonElement | null>;
  cancelClearRef: RefObject<HTMLButtonElement | null>;
  onDownloadIcs: () => void;
  onDownloadCsv: () => void;
  onPrint: () => void;
  onOpenClear: () => void;
  onConfirmClear: () => void;
  onCancelClear: () => void;
  onUseSaved: () => void;
  onKeepMine: () => void;
}

export default function PlanToolbar({
  failed,
  discarded,
  conflict,
  statusMessage,
  confirmingClear,
  clearButtonRef,
  cancelClearRef,
  onDownloadIcs,
  onDownloadCsv,
  onPrint,
  onOpenClear,
  onConfirmClear,
  onCancelClear,
  onUseSaved,
  onKeepMine,
}: PlanToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <div className={styles.toolbarTop}>
        <div className={styles.storageNotes}>
          <p className={styles.storageNote}>{APPLICATION_PLAN_COPY.toolbar.storageNote}</p>
          {failed ? (
            <p role="alert" className={styles.storageWarning}>
              {APPLICATION_PLAN_COPY.toolbar.storageFailedNote}
            </p>
          ) : null}
          {discarded && !failed ? (
            <p role="status" className={styles.storageNote}>
              {APPLICATION_PLAN_COPY.toolbar.storageDiscardedNote}
            </p>
          ) : null}
        </div>

        <div className={styles.toolbarActions}>
          <Button type="button" variant="navy" size="md" onClick={onDownloadIcs}>
            {APPLICATION_PLAN_COPY.toolbar.downloadIcs}
          </Button>
          <Button type="button" variant="outline" size="md" onClick={onDownloadCsv}>
            {APPLICATION_PLAN_COPY.toolbar.downloadCsv}
          </Button>
          <Button type="button" variant="outline" size="md" onClick={onPrint}>
            {APPLICATION_PLAN_COPY.toolbar.printPlan}
          </Button>
          {confirmingClear ? (
            <InlineConfirm
              layout="stacked"
              prompt={APPLICATION_PLAN_COPY.toolbar.clearConfirmPrompt}
              confirmLabel={APPLICATION_PLAN_COPY.toolbar.clearConfirmYes}
              cancelLabel={APPLICATION_PLAN_COPY.toolbar.clearConfirmCancel}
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
              {APPLICATION_PLAN_COPY.toolbar.clearEntries}
            </Button>
          )}
        </div>
      </div>

      <p role="status" aria-live="polite" className={styles.liveStatus}>
        {conflict ? '' : statusMessage}
      </p>
      {conflict ? <DraftConflict onUseSaved={onUseSaved} onKeepMine={onKeepMine} /> : null}
    </div>
  );
}
