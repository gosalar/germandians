import { Accordion, Button } from '@mantine/core';
import { useMounted } from '@mantine/hooks';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router';

import HomeSectionLink from '@/components/HomeSectionLink';
import PageHeader from '@/components/PageHeader';
import { useSettleHashScroll } from '@/hooks/useSettleHashScroll';
import { CONTACT, DESTINATIONS, PROFILE_REVIEW_INTRO, ROUTES, SECTIONS, destinationHref } from '@/utils/constants';
import { FAQ_SECTIONS } from '@/utils/faqSections';

import Answer from './Answer';
import { FAQ_GROUPS } from './data';
import styles from './styles.module.scss';

export default function Faq() {
  const { hash } = useLocation();
  const mounted = useMounted();
  useSettleHashScroll();

  useEffect(() => {
    if (!mounted) return;
    const id = hash.slice(1);
    if (id === FAQ_SECTIONS.writtenQuote) {
      document.getElementById(id)?.querySelector('button')?.focus({ preventScroll: true });
    } else if (FAQ_GROUPS.some((group) => group.id === id)) {
      document.getElementById(id)?.focus({ preventScroll: true });
    }
  }, [hash, mounted]);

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
            {FAQ_GROUPS.map((group) => {
              // Hashes are not sent to the server. Keep prerendering and first hydration closed.
              const openQuote = mounted && group.id === FAQ_SECTIONS.fees && hash === `#${FAQ_SECTIONS.writtenQuote}`;
              return (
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
                  <Accordion key={openQuote ? 'quote-open' : 'default'} multiple order={3} defaultValue={openQuote ? [FAQ_SECTIONS.writtenQuote] : []}>
                    {group.questions.map((item) => (
                      <Accordion.Item key={item.id} id={item.id === FAQ_SECTIONS.writtenQuote ? item.id : undefined} value={item.id}>
                        <Accordion.Control>{item.q}</Accordion.Control>
                        <Accordion.Panel><Answer content={item.a} /></Accordion.Panel>
                      </Accordion.Item>
                    ))}
                  </Accordion>
                </section>
              );
            })}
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
            Get my free profile review
          </Button>
        </div>
      </section>
    </main>
  );
}
