import { Button } from '@mantine/core';
import { Link } from 'react-router';

import { PROFILE_REVIEW_CTA, ROUTES, SECTIONS, hashLink } from '@/utils/constants';
import { FAQ_SECTIONS } from '@/utils/faqSections';
import { requirementsHref } from '@/utils/requirements/topics';
import { siteConfig } from '@/utils/siteConfig';

import { FEES_COPY, feeCopy } from './data';
import Receipt from './Receipt';
import styles from './styles.module.scss';

export default function Fees() {
  const fee = feeCopy(siteConfig.feeAfterAdmission);

  return (
    <section id={SECTIONS.fees} data-screen-label="Fees" className={styles.section}>
      <div className={styles.grid}>
        <div className={styles.copy}>
          <h2 className={styles.title}>
            <span>{FEES_COPY.title}</span>{' '}
            <strong>{FEES_COPY.titleEmphasis}</strong>
          </h2>
          <p className={styles.introBody}>{FEES_COPY.intro}</p>
        </div>

        <div className={styles.receipt}><Receipt feeShort={fee.receipt} /></div>
        <div className={styles.actions}>
          <ul className={styles.links}>
            <li>
              <Link to={`${ROUTES.faq}${hashLink(FAQ_SECTIONS.writtenQuote)}`} className={styles.link}>
                <span>{FEES_COPY.quoteLink}</span>
                <span aria-hidden="true" className={styles.linkArrow}>→</span>
              </Link>
            </li>
            <li>
              <Link to={requirementsHref('costs')} className={styles.link}>
                <span>{FEES_COPY.costsLink}</span>
                <span aria-hidden="true" className={styles.linkArrow}>→</span>
              </Link>
            </li>
            <li>
              <Link to={ROUTES.budget} className={styles.link}>
                <span>{FEES_COPY.budgetLink}</span>
                <span aria-hidden="true" className={styles.linkArrow}>→</span>
              </Link>
            </li>
          </ul>

          <div className={styles.ctas}>
            <Button component="a" href={hashLink(SECTIONS.contact)} variant="yellow-dark" size="lg">
              {PROFILE_REVIEW_CTA}
            </Button>
            <Button component={Link} to={ROUTES.check} variant="ring-dark" size="lg">
              Free German grade check
            </Button>
          </div>
        </div>

      </div>
    </section>
  );
}
