import { Button } from '@mantine/core';
import { Link } from 'react-router';

import HomeSectionLink from '@/components/HomeSectionLink';
import PageHeader from '@/components/PageHeader';
import { useSettleHashScroll } from '@/hooks/useSettleHashScroll';
import {
  DESTINATIONS, NO_LOGIN_NEEDED, PAGE_LINKS, PROFILE_REVIEW_CTA, PROFILE_REVIEW_INTRO, SECTIONS, TOOL_GROUPS, destinationHref, hashLink,
} from '@/utils/constants';

import styles from './styles.module.scss';

const guides = [PAGE_LINKS.requirements, PAGE_LINKS.dmat, PAGE_LINKS.choosingHelp, PAGE_LINKS.parents];

export default function Tools() {
  useSettleHashScroll();

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <div className={styles.inner}>
        <div id={SECTIONS.top}>
          <PageHeader
            title="Every free tool, in the order you’ll need them."
            introduction={`${NO_LOGIN_NEEDED}. Pick the stage you’re at.`}
            variant="regular"
          />
        </div>
        <nav className={styles.stageLinks} aria-label="Jump to a stage">
          {TOOL_GROUPS.map((group) => <a key={group.id} href={hashLink(group.id)}>{group.label}</a>)}
          <a href="#guides">Guides</a>
        </nav>
        {TOOL_GROUPS.map((group) => (
          <section id={group.id} key={group.id} className={styles.section} aria-labelledby={`${group.id}-heading`}>
            <h2 id={`${group.id}-heading`}>{group.label}</h2>
            <ul className={styles.cards}>
              {group.tools.map((tool) => {
                const featured = 'startHere' in tool;
                return (
                  <li key={tool.href} className={styles.card}>
                    <Link to={tool.href} data-featured={featured}>
                      {featured && <span className={styles.tag}>Start here if you’re new</span>}
                      <h3>{tool.label}</h3>
                      <p>{tool.description}</p>
                      <span className={styles.action}>{featured ? 'Start the checklist' : 'Open tool'} <span aria-hidden="true">→</span></span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
        <section id="guides" className={styles.section} aria-labelledby="guides-heading">
          <h2 id="guides-heading">Guides to read</h2>
          <ul className={styles.guides}>
            {guides.map(({ label, destination }) => (
              <li key={label}><Link to={destinationHref(destination)}>{label}</Link></li>
            ))}
          </ul>
        </section>
        <section className={styles.review} aria-labelledby="tools-review">
          <div className={styles.reviewCopy}>
            <h2 id="tools-review">Get your profile reviewed</h2>
            <p>{PROFILE_REVIEW_INTRO}</p>
          </div>
          <Button component={HomeSectionLink} href={destinationHref(DESTINATIONS.contact)} variant="yellow-dark" size="lg">
            {PROFILE_REVIEW_CTA}
          </Button>
        </section>
      </div>
    </main>
  );
}
