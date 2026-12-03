import { Button } from '@mantine/core';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';

import HomeSectionLink from '@/components/HomeSectionLink';
import PageHeader from '@/components/PageHeader';
import { useSettleHashScroll } from '@/hooks/useSettleHashScroll';
import { CONTACT, DESTINATIONS, PROFILE_REVIEW_CTA, PROFILE_REVIEW_INTRO, ROUTES, SECTIONS, destinationHref } from '@/utils/constants';
import { FAQ_SECTIONS } from '@/utils/faqSections';

import Answer from './Answer';
import { FAQ_GROUPS } from './data';
import styles from './styles.module.scss';

export default function Faq() {
  const { hash } = useLocation();
  useSettleHashScroll();

  // Hashes are not sent to the server, so the prerendered page has every answer closed. After mount, a
  // link to the written quote opens that answer and leaves any other open answers as they are.
  useEffect(() => {
    const id = hash.slice(1);
    if (id === FAQ_SECTIONS.writtenQuote) {
      const question = document.getElementById(id);
      if (question instanceof HTMLDetailsElement) question.open = true;
      question?.querySelector('summary')?.focus({ preventScroll: true });
    } else if (FAQ_GROUPS.some((group) => group.id === id)) {
      document.getElementById(id)?.focus({ preventScroll: true });
    }
  }, [hash]);

  return (
    <main id="main-content" tabIndex={-1}>
      <section id={SECTIONS.top} className={styles.section}>
        <div className={styles.grid}>
          <div className={styles.intro}>
            <PageHeader
              variant="compact"
              title="Questions and answers"
              introduction="Find out how the profile review, mentoring and fees work."
            />
            <p className={styles.body}>
              Have a different question?{' '}
              <a href={CONTACT.instagramUrl} target="_blank" rel="noopener" className={styles.inlineLink}>
                DM us on Instagram
              </a>
              .
            </p>
            <nav aria-label="FAQ sections">
              <ul className={styles.sectionLinks}>
                {FAQ_GROUPS.map((group) => (
                  <li key={group.id}><a href={`#${group.id}`}>{group.title}</a></li>
                ))}
              </ul>
            </nav>
          </div>

          <div className={styles.groups}>
            {FAQ_GROUPS.map((group) => (
              <section key={group.id} aria-labelledby={group.id} className={styles.group}>
                <h2 id={group.id} tabIndex={-1} className={styles.groupTitle}>{group.title}</h2>
                {group.note ? (
                  <p className={styles.groupNote}>
                    {group.note.text}{' '}
                    <Link to={ROUTES.requirements} className={styles.inlineLink}>
                      {group.note.link}
                    </Link>
                    .
                  </p>
                ) : null}
                {/* Native disclosures, as in the requirements guide: every answer is in the page's HTML
                    and opens without JavaScript, and opening one leaves the others as they are. */}
                <div className={styles.questions}>
                  {group.questions.map((item) => (
                    <details key={item.id} id={item.id === FAQ_SECTIONS.writtenQuote ? item.id : undefined} className={styles.question}>
                      <summary className={styles.questionSummary}>
                        <span>{item.q}</span>
                        <span aria-hidden="true" className={styles.questionIcon} />
                      </summary>
                      <Answer content={item.a} />
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>
        </div>
      </section>
      <section className={styles.review} aria-labelledby="faq-review-title">
        <div className={styles.reviewInner}>
          <div className={styles.reviewCopy}>
            <h2 id="faq-review-title">Get your profile reviewed</h2>
            <p>{PROFILE_REVIEW_INTRO}</p>
          </div>
          <Button component={HomeSectionLink} href={destinationHref(DESTINATIONS.contact)} variant="yellow-dark" size="lg">
            {PROFILE_REVIEW_CTA}
          </Button>
        </div>
      </section>
    </main>
  );
}
