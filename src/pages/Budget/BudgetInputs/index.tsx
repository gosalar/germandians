import { Button, TextInput } from '@mantine/core';

import SourceNote from '@/components/SourceNote';
import {
  MAX_CUSTOM_ITEMS,
  MAX_FIELD_LENGTH,
  MAX_LABEL_LENGTH,
  MONTHLY_FIELD_IDS,
  ONE_OFF_FIELD_IDS,
  type BudgetCalculation,
  type BudgetState,
} from '@/utils/budget';

import {
  BUDGET_COPY,
  BUDGET_PERIOD_PRESETS,
  MONTHLY_FIELD_COPY,
  ONE_OFF_FIELD_COPY,
} from '../data';
import type { BudgetAction } from '../types';
import styles from './styles.module.scss';

interface BudgetInputsProps {
  budget: BudgetState;
  calc: BudgetCalculation;
  onDispatch: (action: BudgetAction) => void;
  onAddCustom: () => void;
}

export default function BudgetInputs({
  budget,
  calc,
  onDispatch,
  onAddCustom,
}: BudgetInputsProps) {
  const customLimitReached = budget.customOneOffs.length >= MAX_CUSTOM_ITEMS;

  return (
    <>
      {/* 1. Planning period and visitor's typed exchange rate */}
      <section aria-labelledby="budget-period-heading" className={styles.formGroup}>
        <h3 id="budget-period-heading" className={styles.groupTitle}>
          {BUDGET_COPY.periodSectionTitle}
        </h3>

        <div className={styles.presets} role="group" aria-label={BUDGET_COPY.presetsLabel}>
          {BUDGET_PERIOD_PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              aria-pressed={budget.months.trim() === preset.value}
              onClick={() => onDispatch({ type: 'set-months', value: preset.value })}
              className={styles.presetButton}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className={styles.fieldGrid}>
          <div className={styles.fieldCell}>
            <TextInput
              id="budget-months"
              type="text"
              maxLength={MAX_FIELD_LENGTH}
              inputMode="numeric"
              label={BUDGET_COPY.monthsLabel}
              value={budget.months}
              onChange={(event) =>
                onDispatch({ type: 'set-months', value: event.currentTarget.value })
              }
              error={calc.invalid.months ? BUDGET_COPY.monthsError : undefined}
            />
            <p className={styles.fieldHint}>{BUDGET_COPY.monthsHint}</p>
          </div>

          <div className={styles.fieldCell}>
            <TextInput
              id="budget-exchange-rate"
              type="text"
              maxLength={MAX_FIELD_LENGTH}
              inputMode="decimal"
              label={BUDGET_COPY.exchangeRateLabel}
              value={budget.exchangeRate}
              onChange={(event) =>
                onDispatch({ type: 'set-exchange-rate', value: event.currentTarget.value })
              }
              error={calc.invalid.exchangeRate ? BUDGET_COPY.exchangeRateError : undefined}
            />
            <p className={styles.fieldHint}>{BUDGET_COPY.exchangeRateHint}</p>
          </div>
        </div>
      </section>

      {/* 2. Visitor's own monthly living costs */}
      <section aria-labelledby="budget-monthly-heading" className={styles.formGroup}>
        <div className={styles.groupHeader}>
          <h3 id="budget-monthly-heading" className={styles.groupTitle}>
            {BUDGET_COPY.monthlySectionTitle}
          </h3>
          <p className={styles.groupLead}>{BUDGET_COPY.monthlySectionLead}</p>
        </div>

        <div className={styles.fieldGrid}>
          {MONTHLY_FIELD_IDS.map((fieldId) => {
            const copy = MONTHLY_FIELD_COPY[fieldId];
            return (
              <div key={fieldId} className={styles.fieldCell}>
                <TextInput
                  id={`budget-monthly-${fieldId}`}
                  type="text"
                  maxLength={MAX_FIELD_LENGTH}
                  inputMode="decimal"
                  label={copy.label}
                  value={budget.monthly[fieldId]}
                  onChange={(event) =>
                    onDispatch({ type: 'set-monthly', field: fieldId, value: event.currentTarget.value })
                  }
                  error={calc.invalid.monthly[fieldId] ? BUDGET_COPY.amountError : undefined}
                />
                {copy.description ? <p className={styles.fieldHint}>{copy.description}</p> : null}
              </div>
            );
          })}
        </div>

        <ul className={styles.sourceFactList}>
          {BUDGET_COPY.healthInsuranceFacts.map((fact) => (
            <li key={fact.source.url} className={styles.inlineFact}>
              <p className={styles.inlineFactText}>{fact.text}</p>
              <SourceNote source={fact.source} />
            </li>
          ))}
        </ul>
      </section>

      {/* 3. Visitor's own one-off costs */}
      <section aria-labelledby="budget-oneoff-heading" className={styles.formGroup}>
        <div className={styles.groupHeader}>
          <h3 id="budget-oneoff-heading" className={styles.groupTitle}>
            {BUDGET_COPY.oneOffSectionTitle}
          </h3>
          <p className={styles.groupLead}>{BUDGET_COPY.oneOffSectionLead}</p>
        </div>

        <div className={styles.fieldGrid}>
          {ONE_OFF_FIELD_IDS.map((fieldId) => (
            <div key={fieldId} className={styles.fieldCell}>
              <TextInput
                id={`budget-oneoff-${fieldId}`}
                type="text"
                maxLength={MAX_FIELD_LENGTH}
                inputMode="decimal"
                label={ONE_OFF_FIELD_COPY[fieldId].label}
                value={budget.oneOff[fieldId]}
                onChange={(event) =>
                  onDispatch({ type: 'set-one-off', field: fieldId, value: event.currentTarget.value })
                }
                error={calc.invalid.oneOff[fieldId] ? BUDGET_COPY.amountError : undefined}
              />
            </div>
          ))}
        </div>

        <div className={styles.customSection}>
          {budget.customOneOffs.length > 0 ? (
            <>
              <h4 className={styles.subGroupTitle}>{BUDGET_COPY.customItemsTitle}</h4>
              <ul className={styles.customList}>
                {budget.customOneOffs.map((item, index) => (
                  <li key={item.id} className={styles.customRow}>
                    <TextInput
                      id={`budget-custom-label-${item.id}`}
                      type="text"
                      maxLength={MAX_LABEL_LENGTH}
                      label={BUDGET_COPY.customLabelField(index + 1)}
                      value={item.label}
                      onChange={(event) =>
                        onDispatch({
                          type: 'update-custom',
                          id: item.id,
                          key: 'label',
                          value: event.currentTarget.value,
                        })
                      }
                    />
                    <TextInput
                      id={`budget-custom-amount-${item.id}`}
                      type="text"
                      maxLength={MAX_FIELD_LENGTH}
                      inputMode="decimal"
                      label={BUDGET_COPY.customAmountField(index + 1)}
                      value={item.amount}
                      onChange={(event) =>
                        onDispatch({
                          type: 'update-custom',
                          id: item.id,
                          key: 'amount',
                          value: event.currentTarget.value,
                        })
                      }
                      error={
                        calc.invalid.customAmounts[item.id] ? BUDGET_COPY.amountError : undefined
                      }
                    />
                    <Button
                      type="button"
                      variant="ring"
                      size="md"
                      aria-label={BUDGET_COPY.removeCustomLabel(index + 1, item.label)}
                      onClick={() => onDispatch({ type: 'remove-custom', id: item.id })}
                      className={styles.removeButton}
                    >
                      {BUDGET_COPY.removeShort}
                    </Button>
                  </li>
                ))}
              </ul>
            </>
          ) : null}

          <div className={styles.addCustomRow}>
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={onAddCustom}
              aria-describedby={customLimitReached ? 'budget-custom-limit' : undefined}
            >
              {BUDGET_COPY.addCustomButton}
            </Button>
            {customLimitReached ? (
              <p id="budget-custom-limit" className={styles.fieldHint}>
                {BUDGET_COPY.customLimitNote(MAX_CUSTOM_ITEMS)}
              </p>
            ) : null}
          </div>
        </div>
      </section>
    </>
  );
}
