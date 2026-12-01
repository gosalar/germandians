import { Badge, Textarea } from '@mantine/core';

import { ensureElementUnobscured } from '@/utils/focus';
import { MAX_PART_LENGTH, type PartAnalysis, type SopPartId } from '@/utils/sopPlanner';

import {
  SOP_PLANNER_COPY,
  formatFlaggedCount,
  formatMatchedHeading,
  formatWordCount,
  type SopPartSpec,
} from '../data';
import styles from './styles.module.scss';

interface PartCardProps {
  part: SopPartSpec;
  number: number;
  value: string;
  analysis: PartAnalysis;
  onChange: (partId: SopPartId, value: string) => void;
}

export default function PartCard({ part, number, value, analysis, onChange }: PartCardProps) {
  const sectionAnchorId = `part-${part.id}`;
  const headingId = `sop-heading-${part.id}`;
  const inputId = `sop-input-${part.id}`;
  const guidanceId = `sop-guidance-${part.id}`;
  const countId = `sop-count-${part.id}`;
  const hasPrintText = value.trim().length > 0;

  return (
    <div id={sectionAnchorId} className={styles.partCard}>
      <div className={styles.partHead}>
        <h3 id={headingId} className={styles.partTitle}>
          <span aria-hidden="true" className={styles.partNumber}>
            {number}
          </span>{' '}
          <label htmlFor={inputId} className={styles.partLabel}>
            {part.title}
          </label>
        </h3>

        <div className={styles.partMeta}>
          <span
            id={countId}
            data-testid={`word-count-${part.id}`}
            className={styles.wordPill}
          >
            {formatWordCount(analysis.wordCount)}
          </span>
          {analysis.matches.length > 0 ? (
            <Badge className={styles.flagBadge}>
              {formatFlaggedCount(analysis.matches.length)}
            </Badge>
          ) : null}
        </div>
      </div>

      <p id={guidanceId} className={styles.guidance}>
        {part.guidance}
      </p>

      <Textarea
        id={inputId}
        rows={5}
        maxLength={MAX_PART_LENGTH}
        value={value}
        onFocus={(event) => ensureElementUnobscured(event.currentTarget)}
        onChange={(event) => onChange(part.id, event.currentTarget.value)}
        placeholder={part.placeholder}
        aria-describedby={`${guidanceId} ${countId}`}
        classNames={{
          root: styles.fieldRoot,
          input: styles.textarea,
        }}
      />

      {analysis.matches.length > 0 ? (
        <div className={styles.flagsPanel} data-testid={`stock-matches-${part.id}`}>
          <h4 className={styles.flagsTitle}>{SOP_PLANNER_COPY.partFlagsHeading}</h4>

          <div className={styles.previewBox}>
            <span className={styles.previewLabel}>{SOP_PLANNER_COPY.annotatedPreviewLabel}</span>
            <p className={styles.annotatedPreview}>
              {analysis.segments.map((segment, segIndex) =>
                segment.kind === 'match' ? (
                  <mark key={`${segment.phraseId}-${segIndex}`} className={styles.matchedMark}>
                    <span>{segment.text}</span>
                    <span className={styles.matchedRef}>[{segment.noteNumber}]</span>
                  </mark>
                ) : (
                  <span key={`text-${segIndex}`}>{segment.text}</span>
                ),
              )}
            </p>
          </div>

          <ol className={styles.matchList}>
            {analysis.matches.map((match) => (
              <li key={match.item.id} className={styles.matchItem}>
                <div className={styles.matchHead}>
                  <span aria-hidden="true" className={styles.matchNumber}>
                    {match.noteNumber}
                  </span>
                  <span className={styles.matchPhrase}>
                    {formatMatchedHeading(match.item.phrase, match.count)}
                  </span>
                  <span className={styles.matchTag}>{SOP_PLANNER_COPY.stockBadgeLabel}</span>
                </div>
                <p className={styles.matchDetail}>
                  <strong>{SOP_PLANNER_COPY.whyHeading}</strong> {match.item.why}
                </p>
                <p className={styles.matchDetail}>
                  <strong>{SOP_PLANNER_COPY.promptHeading}</strong> {match.item.prompt}
                </p>
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <p className={styles.printPartBody} data-empty={!hasPrintText ? 'true' : undefined}>
        {hasPrintText ? value : SOP_PLANNER_COPY.emptyPrintText}
      </p>
    </div>
  );
}
