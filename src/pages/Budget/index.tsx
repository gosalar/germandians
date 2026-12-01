import { Badge } from '@mantine/core';
import { useState } from 'react';

import ContentContainer from '@/components/ContentContainer';
import { useInlineConfirm } from '@/components/InlineConfirm/useInlineConfirm';
import PageHeader from '@/components/PageHeader';
import { useSettleHashScroll } from '@/hooks/useSettleHashScroll';
import {
  MAX_CUSTOM_ITEMS,
  budgetDraft,
  calculateBudget,
  formatEur,
  formatInr,
  isBudgetEmpty,
  type BudgetState,
} from '@/utils/budget';
import { SECTIONS } from '@/utils/constants';
import { createItemId } from '@/utils/createItemId';
import { useSharedDraft } from '@/utils/useSharedDraft';

import BudgetInputs from './BudgetInputs';
import BudgetSummary from './BudgetSummary';
import OfficialFeesSection from './OfficialFeesSection';
import WorksheetHeader from './WorksheetHeader';
import { BUDGET_COPY } from './data';
import { updateBudget, type BudgetAction } from './types';
import styles from './styles.module.scss';

export default function Budget() {
  useSettleHashScroll();
  const { value: budget, change, clear, conflict, failed, useSaved: acceptSaved, keepMine } =
    useSharedDraft(budgetDraft);
  const [clearNotice, setClearNotice] = useState('');

  const {
    basis: clearBasis,
    open: confirmingClear,
    triggerRef: clearButtonRef,
    cancelRef: cancelClearRef,
    openConfirm: openClearConfirm,
    closeConfirm: closeClearConfirm,
  } = useInlineConfirm<BudgetState>();

  const dispatch = (action: BudgetAction) => {
    setClearNotice('');
    change(updateBudget(budget, action));
  };

  const calc = calculateBudget(budget);

  const handleAddCustom = () => {
    if (budget.customOneOffs.length >= MAX_CUSTOM_ITEMS) return;
    dispatch({ type: 'add-custom', id: createItemId('custom') });
  };

  const handleConfirmClear = async () => {
    if (!clearBasis) return;
    closeClearConfirm();
    const result = await clear(clearBasis);
    setClearNotice({
      saved: BUDGET_COPY.clearedStatus,
      failed: BUDGET_COPY.clearFailedStatus,
      conflict: '',
    }[result]);
  };

  const handlePrint = () => {
    window.print();
  };

  const periodEurDisplay =
    calc.periodTotalEur !== null ? formatEur(calc.periodTotalEur) : BUDGET_COPY.emptyValue;

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <section id={SECTIONS.top} className={styles.section}>
        <ContentContainer width="wide">
          <PageHeader
            title={BUDGET_COPY.title}
            introduction={BUDGET_COPY.lede}
            variant="compact"
            leading={(
              <div className={styles.badges}>
                {BUDGET_COPY.badges.map((badge, index) => (
                  <Badge
                    key={badge}
                    className={styles.badge}
                    data-tone={index === 0 ? 'green' : undefined}
                  >
                    {badge}
                  </Badge>
                ))}
              </div>
            )}
          />

          <div className={styles.workbench}>
            <div className={styles.worksheet}>
              <WorksheetHeader
                confirmingClear={confirmingClear}
                clearButtonRef={clearButtonRef}
                cancelClearRef={cancelClearRef}
                conflict={conflict}
                failed={failed}
                clearStatusText={clearNotice && isBudgetEmpty(budget) ? clearNotice : ''}
                onPrint={handlePrint}
                onOpenClear={() => openClearConfirm(budget)}
                onConfirmClear={handleConfirmClear}
                onCancelClear={() => closeClearConfirm()}
                onUseSaved={() => {
                  setClearNotice('');
                  acceptSaved();
                }}
                onKeepMine={keepMine}
              />

              <BudgetInputs
                budget={budget}
                calc={calc}
                onDispatch={dispatch}
                onAddCustom={handleAddCustom}
              />

              <OfficialFeesSection budget={budget} calc={calc} onDispatch={dispatch} />

              {/* Compact totals strip below all worksheet inputs on narrow viewports */}
              <div aria-hidden="true" className={styles.mobileTotalsBar}>
                <div className={styles.mobileTotalItem}>
                  <span className={styles.mobileTotalLabel}>{BUDGET_COPY.mobileMonthlyLabel}</span>
                  <span className={styles.mobileTotalEur}>{formatEur(calc.monthlyTotalEur)}</span>
                </div>
                <div className={styles.mobileTotalItem}>
                  <span className={styles.mobileTotalLabel}>{BUDGET_COPY.mobilePeriodLabel}</span>
                  <span className={styles.mobileTotalEur}>{periodEurDisplay}</span>
                  {calc.periodTotalEur !== null && calc.unconvertedInrFee > 0 ? (
                    <span>{BUDGET_COPY.plusInrFee(formatInr(calc.unconvertedInrFee))}</span>
                  ) : null}
                </div>
              </div>
            </div>

            <BudgetSummary calc={calc} periodEurDisplay={periodEurDisplay} />
          </div>
        </ContentContainer>
      </section>
    </main>
  );
}
