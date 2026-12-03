import { Accordion } from '@mantine/core';
import { Link } from 'react-router';

import Answer from '@/pages/Faq/Answer';
import { FAQ_GROUPS, FEATURED_FAQ } from '@/pages/Faq/data';
import { CONTACT, ROUTES, SECTIONS } from '@/utils/constants';

import styles from './styles.module.scss';

/** Link to a question's group on /faq only when the group holds more than that question. */
function groupHasMore(groupId: string) {
  return (FAQ_GROUPS.find((group) => group.id === groupId)?.questions.length ?? 0) > 1;
}

export default function Faq() {
  return (
    <section id={SECTIONS.faq} data-screen-label="FAQ" className={styles.section}>
      <div className={styles.grid}>
        <div className={styles.intro}>
          <h2 className={styles.title}>Before you send your details</h2>
          <p className={styles.body}>
            Answers to what students ask us first. Anything else,{' '}
            <a href={CONTACT.instagramUrl} target="_blank" rel="noopener" className={styles.inlineLink}>
              DM us on Instagram
            </a>
            .
          </p>
        </div>

        <div className={styles.questions}>
          <Accordion multiple order={3}>
            {FEATURED_FAQ.map((item) => (
              <Accordion.Item key={item.id} value={item.id}>
                <Accordion.Control>{item.q}</Accordion.Control>
                <Accordion.Panel>
                  <Answer content={item.a}>
                    {groupHasMore(item.group) ? (
                      <p><Link to={{ pathname: ROUTES.faq, hash: `#${item.group}` }}>More in the full FAQ: {item.groupTitle}</Link></p>
                    ) : null}
                  </Answer>
                </Accordion.Panel>
              </Accordion.Item>
            ))}
          </Accordion>
          <Link to={ROUTES.faq} className={`${styles.inlineLink} ${styles.seeAll}`}>See all FAQs</Link>
        </div>
      </div>
    </section>
  );
}
