import { TextInput } from '@mantine/core';

import SourceNote from '@/components/SourceNote';
import {
  MAX_FIELD_LENGTH,
  OFFICIAL_FEES,
  SEMESTER_CONTRIBUTION_REFERENCE,
  TUITION_PUBLIC_PRIVATE_REFERENCE,
  TUITION_TUM_EXAMPLE,
  type BudgetCalculation,
  type BudgetState,
} from '@/utils/budget';

import { BUDGET_COPY } from '../data';
import type { BudgetAction } from '../types';
import styles from './styles.module.scss';

interface OfficialFeesSectionProps {
  budget: BudgetState;
  calc: BudgetCalculation;
  onDispatch: (action: BudgetAction) => void;
}

export default function OfficialFeesSection({ budget, calc, onDispatch }: OfficialFeesSectionProps) {
  return (
    <>
      {/* 4. Optional official fixed fees from applicationFacts.ts */}
      <section aria-labelledby="budget-official-heading" className={styles.formGroup}>
        <div className={styles.groupHeader}>
          <h3 id="budget-official-heading" className={styles.groupTitle}>
            {BUDGET_COPY.officialSectionTitle}
          </h3>
          <p className={styles.groupLead}>{BUDGET_COPY.officialSectionLead}</p>
        </div>

        <ul className={styles.officialList}>
          {OFFICIAL_FEES.map((fee) => {
            const selected = budget.officialFees[fee.id];
            return (
              <li key={fee.id} className={styles.officialCard} data-selected={selected || undefined}>
                <div className={styles.officialCardHead}>
                  <div className={styles.officialMeta}>
                    <span className={styles.officialName}>{fee.label}</span>
                    <span className={styles.officialAmount}>{fee.amountLabel}</span>
                  </div>
                  <button
                    type="button"
                    aria-pressed={selected}
                    aria-label={BUDGET_COPY.toggleFeeAria(fee.label, fee.amountLabel)}
                    onClick={() => onDispatch({ type: 'toggle-official', fee: fee.id })}
                    className={styles.feeToggleButton}
                  >
                    {selected ? `✓ ${BUDGET_COPY.includedFee}` : BUDGET_COPY.includeFee}
                  </button>
                </div>

                <p className={styles.officialDetail}>{fee.detail}</p>
                <SourceNote source={fee.source} />

                {fee.id === 'uniAssist' && selected ? (
                  <div className={styles.extraCoursesField}>
                    <TextInput
                      id="budget-extra-uniassist"
                      type="text"
                      maxLength={MAX_FIELD_LENGTH}
                      inputMode="numeric"
                      label={BUDGET_COPY.extraUniAssistLabel}
                      value={budget.extraUniAssistCourses}
                      onChange={(event) =>
                        onDispatch({ type: 'set-extra-courses', value: event.currentTarget.value })
                      }
                      error={
                        calc.invalid.extraUniAssistCourses ? BUDGET_COPY.extraUniAssistError : undefined
                      }
                    />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>

      {/* Official reference notes on semester contributions and tuition */}
      <section aria-labelledby="budget-university-notes-heading" className={styles.formGroup}>
        <h3 id="budget-university-notes-heading" className={styles.groupTitle}>
          {BUDGET_COPY.referenceHeading}
        </h3>
        <ul className={styles.referenceList}>
          <li className={styles.referenceItem}>
            <div className={styles.referenceHead}>
              <strong>{SEMESTER_CONTRIBUTION_REFERENCE.label}</strong>
              {SEMESTER_CONTRIBUTION_REFERENCE.amount ? (
                <span className={styles.referenceAmount}>
                  {SEMESTER_CONTRIBUTION_REFERENCE.amount}
                </span>
              ) : null}
            </div>
            <p className={styles.referenceDetail}>{SEMESTER_CONTRIBUTION_REFERENCE.detail}</p>
            {SEMESTER_CONTRIBUTION_REFERENCE.source ? (
              <SourceNote source={SEMESTER_CONTRIBUTION_REFERENCE.source} />
            ) : null}
          </li>

          <li className={styles.referenceItem}>
            <div className={styles.referenceHead}>
              <strong>{TUITION_PUBLIC_PRIVATE_REFERENCE.label}</strong>
            </div>
            <p className={styles.referenceDetail}>{TUITION_PUBLIC_PRIVATE_REFERENCE.detail}</p>
            {TUITION_PUBLIC_PRIVATE_REFERENCE.source ? (
              <SourceNote source={TUITION_PUBLIC_PRIVATE_REFERENCE.source} />
            ) : null}
          </li>

          <li className={styles.referenceItem}>
            <div className={styles.referenceHead}>
              <strong>{TUITION_TUM_EXAMPLE.label}</strong>
              {TUITION_TUM_EXAMPLE.amount ? (
                <span className={styles.referenceAmount}>{TUITION_TUM_EXAMPLE.amount}</span>
              ) : null}
            </div>
            <p className={styles.referenceDetail}>{TUITION_TUM_EXAMPLE.detail}</p>
            {TUITION_TUM_EXAMPLE.source ? (
              <SourceNote source={TUITION_TUM_EXAMPLE.source} />
            ) : null}
          </li>
        </ul>
      </section>
    </>
  );
}
