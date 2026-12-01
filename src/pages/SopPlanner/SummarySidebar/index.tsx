import { Button } from '@mantine/core';
import type { RefObject } from 'react';

import DraftConflict from '@/components/DraftConflict';
import InlineConfirm from '@/components/InlineConfirm';
import { hashLink } from '@/utils/constants';
import type { OutlineAnalysis } from '@/utils/sopPlanner';

import {
  SOP_PARTS,
  SOP_PLANNER_COPY,
  formatWordCount,
  getStockSummaryText,
} from '../data';
import styles from './styles.module.scss';

interface SummarySidebarProps {
  analysis: OutlineAnalysis;
  hasAnyText: boolean;
  conflict: boolean;
  storageFailed: boolean;
  statusAnnouncement: string;
  confirmingClear: boolean;
  clearButtonRef: RefObject<HTMLButtonElement | null>;
  cancelClearRef: RefObject<HTMLButtonElement | null>;
  onUseSaved: () => void;
  onKeepMine: () => void;
  onPrint: () => void;
  onOpenClear: () => void;
  onConfirmClear: () => void;
  onCancelClear: () => void;
}

export default function SummarySidebar({
  analysis,
  hasAnyText,
  conflict,
  storageFailed,
  statusAnnouncement,
  confirmingClear,
  clearButtonRef,
  cancelClearRef,
  onUseSaved,
  onKeepMine,
  onPrint,
  onOpenClear,
  onConfirmClear,
  onCancelClear,
}: SummarySidebarProps) {
  const stockSummaryText = getStockSummaryText(hasAnyText, analysis.totalFlaggedPhrases);

  return (
    <aside aria-labelledby="sop-summary-title" className={styles.summaryCard}>
      <div className={styles.summaryHead}>
        <h2 id="sop-summary-title" className={styles.summaryTitle}>
          {SOP_PLANNER_COPY.summaryTitle}
        </h2>
        <div
          aria-live="polite"
          aria-atomic="true"
          data-testid="sop-total-live"
          className={styles.totalsRow}
        >
          <span className={styles.totalLabel}>{SOP_PLANNER_COPY.totalWordsLabel}</span>
          <span className={styles.totalValue} data-testid="sop-total-words">
            {formatWordCount(analysis.totalWords)}
          </span>
        </div>
      </div>

      <div className={styles.stockSummaryBox} data-testid="sop-stock-summary">
        <span className={styles.stockSummaryLabel}>{SOP_PLANNER_COPY.stockCheckTitle}</span>
        <p className={styles.stockSummaryText}>{stockSummaryText}</p>
      </div>

      {conflict ? <DraftConflict onUseSaved={onUseSaved} onKeepMine={onKeepMine} /> : null}

      <div className={styles.breakdown}>
        <h3 className={styles.breakdownTitle}>{SOP_PLANNER_COPY.partBreakdownTitle}</h3>
        <ol className={styles.breakdownList}>
          {SOP_PARTS.map((part, index) => (
            <li key={part.id} className={styles.breakdownItem}>
              <a href={hashLink(`part-${part.id}`)} className={styles.breakdownLink}>
                {index + 1}. {part.shortTitle}
              </a>
              <span className={styles.breakdownCount}>
                {formatWordCount(analysis.parts[part.id].wordCount)}
              </span>
            </li>
          ))}
        </ol>
      </div>

      <p className={styles.browserNote}>{SOP_PLANNER_COPY.browserNote}</p>

      {storageFailed ? (
        <p role="alert" className={styles.storageWarning}>
          {SOP_PLANNER_COPY.storageWarning}
        </p>
      ) : null}

      <div className={styles.summaryActions}>
        <Button type="button" variant="yellow-dark" size="lg" onClick={onPrint}>
          {SOP_PLANNER_COPY.printButton}
        </Button>
        {confirmingClear ? (
          <InlineConfirm
            tone="dark"
            layout="stacked"
            prompt={SOP_PLANNER_COPY.clearConfirmPrompt}
            confirmLabel={SOP_PLANNER_COPY.clearConfirmYes}
            cancelLabel={SOP_PLANNER_COPY.clearConfirmCancel}
            cancelRef={cancelClearRef}
            onConfirm={onConfirmClear}
            onCancel={onCancelClear}
          />
        ) : (
          <Button
            ref={clearButtonRef}
            type="button"
            variant="ring-dark"
            size="md"
            onClick={onOpenClear}
          >
            {SOP_PLANNER_COPY.clearButton}
          </Button>
        )}
      </div>

      <div role="status" aria-live="polite" aria-atomic="true" className={styles.statusRegion}>
        {statusAnnouncement}
      </div>
    </aside>
  );
}
