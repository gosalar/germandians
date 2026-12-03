import { Badge, Button } from '@mantine/core';
import { Link } from 'react-router';
import flagPainting from '@/assets/images/flag-painting.jpg';
import { usePageChromeActions } from '@/contexts/PageChrome/usePageChrome';
import { FEE_POLICY, ROUTES, SECTIONS, hashLink, type IntakeStatus } from '@/utils/constants';
import { siteConfig } from '@/utils/siteConfig';

import { HERO_COPY } from './data';
import styles from './styles.module.scss';

/** Badge colours per intake status ([background, ink]). "Not confirmed" shows no badge. */
const STATUS_COLORS: Partial<Record<IntakeStatus, [string, string]>> = {
  'Enquiries open': ['#e1f0e4', '#17692f'],
  'Waitlist only': ['#fdeedb', '#8f4700'],
  'Enquiries closed': ['#fbe4e1', '#a8221a'],
};

function IntakeStatusBadge() {
  const colors = STATUS_COLORS[siteConfig.intakeStatus];
  if (!colors) return null;
  const [background, ink] = colors;
  return (
    <Badge component="span" variant="intake" style={{ background, color: ink }}>
      {siteConfig.intakeStatus}
    </Badge>
  );
}

function Painting() {
  return (
    <div className={styles.art}>
      <img
        src={flagPainting}
        alt={HERO_COPY.paintingAlt}
        draggable={false}
        fetchPriority="high"
        className={styles.painting}
      />
    </div>
  );
}

export default function Hero() {
  const { heroCtaRef } = usePageChromeActions();

  return (
    <header id={SECTIONS.top} className={styles.hero}>
      <div className={styles.grid}>
        <div className={styles.copy}>
          <h1 className={styles.title}>{HERO_COPY.title}</h1>
          <p className={styles.lede}>{HERO_COPY.lede}</p>
          <a href={hashLink(SECTIONS.fees)} className={styles.feeBadge}>
            <span className={styles.feeAmount}>{FEE_POLICY.amount}</span>
            <span className={styles.feeText}>{FEE_POLICY.timing}.</span>
          </a>
          <div ref={heroCtaRef} className={styles.ctas}>
            <Button component="a" href={hashLink(SECTIONS.contact)} variant="yellow" size="lg">
              {HERO_COPY.profileReview}
            </Button>
            <Button component={Link} to={ROUTES.tools} variant="ring" size="lg">
              {HERO_COPY.tools}
            </Button>
          </div>
          <div className={styles.meta}>
            <div className={styles.intake}>
              <p className={styles.note}><strong className={styles.intakeLabel}>{HERO_COPY.intakeLabel}</strong>{' '}{HERO_COPY.intakeNote}</p>
              <IntakeStatusBadge />
            </div>
          </div>
        </div>
        <Painting />
      </div>
    </header>
  );
}
