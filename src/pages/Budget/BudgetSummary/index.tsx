import { Button } from '@mantine/core';
import { Link } from 'react-router';

import HomeSectionLink from '@/components/HomeSectionLink';
import SourceNote from '@/components/SourceNote';
import {
  BLOCKED_ACCOUNT_REFERENCE,
  formatEur,
  formatInr,
  type BudgetCalculation,
} from '@/utils/budget';
import { DESTINATIONS, destinationHref } from '@/utils/constants';

import { BUDGET_COPY } from '../data';
import styles from './styles.module.scss';

interface BudgetSummaryProps {
  calc: BudgetCalculation;
  periodEurDisplay: string;
}

export default function BudgetSummary({ calc, periodEurDisplay }: BudgetSummaryProps) {
  return (
    <div className={styles.summary}>
      <div
        aria-live="polite"
        aria-atomic="true"
        data-testid="budget-live-summary"
        className={styles.liveSummary}
      >
        <div className={styles.summaryHead}>
          <span className={styles.summaryKicker}>{BUDGET_COPY.summaryKicker}</span>
          <h2 className={styles.summaryTitle}>
            {calc.months !== null
              ? BUDGET_COPY.summaryHeadingWithPeriod(calc.months)
              : BUDGET_COPY.summaryHeadingWithoutPeriod}
          </h2>
        </div>

        {calc.invalid.hasAnyInvalid ? (
          <p role="status" className={styles.validationBanner}>
            {BUDGET_COPY.validationWarning}
          </p>
        ) : null}

        <div className={styles.totalsGrid}>
          <div className={styles.totalCard}>
            <span className={styles.cardLabel}>{BUDGET_COPY.monthlyCardLabel}</span>
            <div className={styles.cardEur} data-testid="budget-monthly-eur">
              {formatEur(calc.monthlyTotalEur)}
            </div>
            <div className={styles.cardInr} data-testid="budget-monthly-inr">
              {calc.monthlyTotalInr !== null ? formatInr(calc.monthlyTotalInr) : BUDGET_COPY.ratePrompt}
            </div>
          </div>

          <div className={styles.totalCard}>
            <span className={styles.cardLabel}>{BUDGET_COPY.periodCardLabel(calc.months)}</span>
            <div className={styles.cardEur} data-testid="budget-period-eur">
              {periodEurDisplay}
            </div>
            {calc.periodTotalEur !== null && calc.unconvertedInrFee > 0 ? (
              <div className={styles.unconvertedNote}>
                {BUDGET_COPY.plusInrFee(formatInr(calc.unconvertedInrFee))}
              </div>
            ) : null}
            <div className={styles.cardInr} data-testid="budget-period-inr">
              {calc.months === null
                ? BUDGET_COPY.monthsPrompt
                : calc.periodTotalInr !== null
                  ? formatInr(calc.periodTotalInr)
                  : BUDGET_COPY.ratePrompt}
            </div>
          </div>
        </div>

        {calc.exchangeRate !== null ? (
          <p className={styles.rateNote}>{BUDGET_COPY.roundingNote(calc.exchangeRate)}</p>
        ) : null}
      </div>

      {/* Itemised breakdown */}
      <div className={styles.breakdownCard}>
        <h3 id="budget-breakdown-title" className={styles.breakdownTitle}>
          {BUDGET_COPY.breakdownTitle}
        </h3>
        <table className={styles.breakdownTable} aria-labelledby="budget-breakdown-title">
          <thead className={styles.breakdownHead}>
            <tr>
              <th scope="col">{BUDGET_COPY.colItem}</th>
              <th scope="col">{BUDGET_COPY.colEur}</th>
              <th scope="col">{BUDGET_COPY.colInr}</th>
            </tr>
          </thead>
          <tbody className={styles.breakdownBody}>
            <tr className={styles.breakdownRow}>
              <th scope="row">{BUDGET_COPY.rowMonthlyLiving}</th>
              <td data-currency={BUDGET_COPY.colEur}>{formatEur(calc.monthlyTotalEur)}</td>
              <td data-currency={BUDGET_COPY.colInr}>
                {calc.monthlyTotalInr !== null ? formatInr(calc.monthlyTotalInr) : BUDGET_COPY.emptyValue}
              </td>
            </tr>
            <tr className={styles.breakdownRow}>
              <th scope="row">
                {calc.months !== null
                  ? BUDGET_COPY.rowPeriodLiving(calc.months)
                  : BUDGET_COPY.rowPeriodLivingPending}
              </th>
              <td data-currency={BUDGET_COPY.colEur}>
                {calc.livingPeriodEur !== null ? formatEur(calc.livingPeriodEur) : BUDGET_COPY.emptyValue}
              </td>
              <td data-currency={BUDGET_COPY.colInr}>
                {calc.livingPeriodInr !== null ? formatInr(calc.livingPeriodInr) : BUDGET_COPY.emptyValue}
              </td>
            </tr>
            <tr className={styles.breakdownRow}>
              <th scope="row">{BUDGET_COPY.rowVisitorOneOff}</th>
              <td data-currency={BUDGET_COPY.colEur}>{formatEur(calc.visitorOneOffTotalEur)}</td>
              <td data-currency={BUDGET_COPY.colInr}>
                {calc.exchangeRate !== null
                  ? formatInr(calc.visitorOneOffTotalEur * calc.exchangeRate)
                  : BUDGET_COPY.emptyValue}
              </td>
            </tr>
            <tr className={styles.breakdownRow}>
              <th scope="row">{BUDGET_COPY.rowOfficialEurFees}</th>
              <td data-currency={BUDGET_COPY.colEur}>{formatEur(calc.officialOneOffEur)}</td>
              <td data-currency={BUDGET_COPY.colInr}>
                {calc.exchangeRate !== null
                  ? formatInr(calc.officialOneOffEur * calc.exchangeRate)
                  : BUDGET_COPY.emptyValue}
              </td>
            </tr>
            {calc.officialOneOffInr > 0 ? (
              <tr className={styles.breakdownRow}>
                <th scope="row">{BUDGET_COPY.rowOfficialInrFees}</th>
                <td data-currency={BUDGET_COPY.colEur}>
                  {calc.exchangeRate !== null
                    ? formatEur(calc.officialOneOffInr / calc.exchangeRate)
                    : BUDGET_COPY.emptyValue}
                </td>
                <td data-currency={BUDGET_COPY.colInr}>{formatInr(calc.officialOneOffInr)}</td>
              </tr>
            ) : null}
          </tbody>
          <tfoot className={styles.breakdownFoot}>
            <tr className={styles.breakdownRow}>
              <th scope="row">{BUDGET_COPY.rowPeriodTotal}</th>
              <td data-currency={BUDGET_COPY.colEur}>
                {calc.periodTotalEur !== null
                  ? calc.unconvertedInrFee > 0
                    ? `${formatEur(calc.periodTotalEur)} + ${formatInr(calc.unconvertedInrFee)}`
                    : formatEur(calc.periodTotalEur)
                  : BUDGET_COPY.emptyValue}
              </td>
              <td data-currency={BUDGET_COPY.colInr}>
                {calc.periodTotalInr !== null
                  ? formatInr(calc.periodTotalInr)
                  : BUDGET_COPY.emptyValue}
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* Official blocked-account reference, separated from personal living costs */}
      <section
        aria-labelledby="budget-blocked-heading"
        data-testid="budget-blocked-reference"
        className={styles.blockedCard}
      >
        <div className={styles.blockedHeader}>
          <p className={styles.blockedGermanTag}>
            <span lang="de">{BUDGET_COPY.blockedGerman.de}</span>
            <span>{` · ${BUDGET_COPY.blockedGerman.en}`}</span>
          </p>
          <h3 id="budget-blocked-heading" className={styles.blockedTitle}>
            {BUDGET_COPY.blockedHeading}
          </h3>
        </div>

        <p className={styles.blockedDistinction}>{BUDGET_COPY.blockedDistinction}</p>

        <div className={styles.blockedFigures}>
          <div className={styles.blockedFigureBox}>
            <span className={styles.blockedFigureLabel}>{BUDGET_COPY.blockedMonthlyLabel}</span>
            <strong className={styles.blockedFigureEur}>
              {formatEur(calc.blockedAccount.monthlyEur)}
            </strong>
            {calc.blockedAccount.monthlyInr !== null ? (
              <span className={styles.blockedFigureInr}>
                {formatInr(calc.blockedAccount.monthlyInr)}
              </span>
            ) : null}
          </div>

          <div className={styles.blockedFigureBox}>
            <span className={styles.blockedFigureLabel}>
              {BUDGET_COPY.blockedAnnualLabel(calc.blockedAccount.months)}
            </span>
            <strong className={styles.blockedFigureEur}>
              {formatEur(calc.blockedAccount.annualEur)}
            </strong>
            {calc.blockedAccount.annualInr !== null ? (
              <span className={styles.blockedFigureInr}>
                {formatInr(calc.blockedAccount.annualInr)}
              </span>
            ) : null}
          </div>
        </div>

        <p className={styles.blockedDetail}>{BLOCKED_ACCOUNT_REFERENCE.detail}</p>
        <SourceNote source={BLOCKED_ACCOUNT_REFERENCE.source} />
      </section>

      {/* Guide cross-links and profile review CTA */}
      <div className={styles.guidesCard}>
        <h3 className={styles.guidesHeading}>{BUDGET_COPY.guidesHeading}</h3>
        <p className={styles.guidesBody}>{BUDGET_COPY.guidesBody}</p>
        <div className={styles.guideLinks}>
          <Link to={BUDGET_COPY.costsLink.href} className={styles.guideLink}>
            {BUDGET_COPY.costsLink.label}
          </Link>
          <Link to={BUDGET_COPY.visaLink.href} className={styles.guideLink}>
            {BUDGET_COPY.visaLink.label}
          </Link>
        </div>

        <div className={styles.ctaRow}>
          <Button
            component={HomeSectionLink}
            href={destinationHref(DESTINATIONS.profileReview)}
            variant="yellow"
            size="lg"
          >
            {BUDGET_COPY.ctaLabel}
          </Button>
          <div className={styles.zeroFeeCallout}>
            <span className={styles.zeroFeeText}>{BUDGET_COPY.feePromise}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
