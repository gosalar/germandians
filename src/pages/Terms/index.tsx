import type { ReactNode } from 'react';
import { Link } from 'react-router';

import ContentContainer from '@/components/ContentContainer';
import MinimalNav from '@/components/MinimalNav';
import PageHeader from '@/components/PageHeader';
import {
  ADMISSION_DECISION,
  ARRIVAL_SUPPORT,
  CONTACT,
  DMAT_PRACTICE,
  EXTERNAL_COSTS_SEPARATE,
  FEE_POLICY,
  FEE_PROMISE,
  GERMAN_LESSONS,
  MENTORING,
  QUOTE_TOPICS,
  ROUTES,
  SECTIONS,
  SETBACKS_POLICY,
} from '@/utils/constants';
import { privacyConfig as privacy } from '@/utils/siteConfig';

import styles from './styles.module.scss';

/** Details the team still has to fill in before launch. */
function Placeholder({ value, children }: { value: string; children: ReactNode }) {
  if (value) return value;
  return <mark className={styles.placeholder}>{children}</mark>;
}

const emailLink = (
  <a href={`mailto:${CONTACT.email}`} className={styles.email}>
    {CONTACT.email}
  </a>
);

export default function Terms() {
  const showNames = privacy.names || privacy.showPlaceholders;
  const showAddress = privacy.address || privacy.showPlaceholders;
  const names = <Placeholder value={privacy.names}>[registered business name]</Placeholder>;

  return (
    <>
      <MinimalNav back={{ to: ROUTES.home, label: 'Back to the site' }} />

      <main id="main-content" tabIndex={-1} className={styles.main}>
        <ContentContainer width="prose">
          <article className={styles.article}>
            <PageHeader
              variant="regular"
              title="Terms of use"
              introduction="These terms set out how you may use the Germandians website, its free study tools and how written quotes apply to our paid services."
              meta={<p className={styles.updated}>Last updated 30 November 2026</p>}
            />

            <section className={styles.section}>
              <h2 className={styles.heading}>Who operates this site</h2>
              {showNames || showAddress ? (
                <p className={styles.text}>
                  {showNames ? (
                    <>Germandians is operated by {names}{showAddress ? ', ' : ''}</>
                  ) : (
                    'Postal address: '
                  )}
                  {showAddress ? <Placeholder value={privacy.address}>[business postal address]</Placeholder> : null}.
                </p>
              ) : null}
              <p className={styles.plain}>Email: {emailLink}</p>
            </section>

            <section className={styles.section}>
              <h2 className={styles.heading}>Using this website and its tools</h2>
              <p className={styles.text}>
                The guides and planning tools on this website are provided for general information and personal study
                planning. They include the grade check, requirements guide, dMAT practice, application plan,
                credit-matching worksheet, study budget planner, SOP planner, arrival checklist and German words
                glossary.
              </p>
              <p className={styles.text}>
                {ADMISSION_DECISION} Results, next-steps slips and worksheets depend on the marks and details you enter
                and do not constitute an eligibility decision, official grade conversion or credit assessment.
              </p>
              <p className={styles.text}>
                Entries you save in the browser-based tools stay on your device and can be removed by clearing your
                entries or your browser storage. Export or print any plan or worksheet you want to keep.
              </p>
            </section>

            <section className={styles.section}>
              <h2 className={styles.heading}>Official rules and external links</h2>
              <p className={styles.text}>
                German universities, APS India, g.a.s.t., uni-assist, German missions and other official bodies set and
                update their own admission requirements, fees and deadlines. Links to official sources show the date they
                were last reviewed; always check the current rules directly on the relevant organisation’s website before
                you apply or pay a fee.
              </p>
              <p className={styles.text}>{EXTERNAL_COSTS_SEPARATE}</p>
            </section>

            <section className={styles.section}>
              <h2 className={styles.heading}>dMAT practice material</h2>
              <p className={styles.text}>{DMAT_PRACTICE.independence}</p>
              <p className={styles.text}>
                Practice records report task counts and worked explanations for your own preparation. They are not
                official test scores, percentiles or pass or fail results.
              </p>
            </section>

            <section className={styles.section}>
              <h2 className={styles.heading}>Community, enquiries and paid services</h2>
              <p className={styles.text}>
                {MENTORING.community} Reading this website or submitting an enquiry form does not start a paid service
                or create a mentoring agreement.
              </p>
              <p className={styles.text}>
                {FEE_PROMISE} {FEE_POLICY.exception}
              </p>
              <p className={styles.text}>{QUOTE_TOPICS.lead}</p>
              <ul className={styles.list}>
                {QUOTE_TOPICS.items.map((item) => (
                  <li key={item}>
                    <span className={styles.bullet} data-color="navy" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <p className={styles.text}>{SETBACKS_POLICY}</p>
              <p className={styles.text}>
                {ARRIVAL_SUPPORT.availability} {ARRIVAL_SUPPORT.quote}
              </p>
              <p className={styles.text}>
                {GERMAN_LESSONS.separate} {GERMAN_LESSONS.charges} {GERMAN_LESSONS.certificate}
              </p>
            </section>

            <section className={styles.section}>
              <h2 className={styles.heading}>Site content and acceptable use</h2>
              <p className={styles.text}>
                You may read, print and export your own plans and worksheets for personal, non-commercial use. You may
                not republish the guides or dMAT practice material as your own, present practice material as official test
                questions, or send false or automated enquiry submissions through our forms.
              </p>
            </section>

            <section className={styles.section}>
              <h2 className={styles.heading}>Privacy</h2>
              <p className={styles.text}>
                How we handle browser-stored work and details you send through an enquiry form is set out in our{' '}
                <Link to={ROUTES.privacy} className={styles.backToForm}>
                  Privacy note
                </Link>
                .
              </p>
            </section>

            <div className={styles.footer}>
              <span>Questions about these terms: {emailLink}</span>
              <div className={styles.footerLinks}>
                <Link to={ROUTES.privacy} className={styles.backToForm}>
                  Privacy note
                </Link>
                <Link to={{ pathname: ROUTES.home, hash: SECTIONS.contactForm }} className={styles.backToForm}>
                  Back to the form
                </Link>
              </div>
            </div>
          </article>
        </ContentContainer>
      </main>
    </>
  );
}
