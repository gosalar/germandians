import { useEffect, useState } from 'react';

import HomeSectionLink from '@/components/HomeSectionLink';
import { usePageChrome } from '@/contexts/PageChrome/usePageChrome';
import { DESTINATIONS, destinationHref } from '@/utils/constants';
import { whatsapp } from '@/utils/siteConfig';

import { ACTION_BAR_COPY } from './data';
import styles from './styles.module.scss';

/**
 * Phone-only bar with the two quickest ways to reach us. It slides in once the
 * hero buttons have scrolled away and hides again while the form is on screen.
 */
export default function MobileActionBar() {
  const { heroCtaInView, formInView, menuOpen, immersive } = usePageChrome();
  const [footerInView, setFooterInView] = useState(false);
  useEffect(() => {
    const footer = document.querySelector('footer');
    if (!footer) return;
    const observer = new IntersectionObserver(([entry]) => setFooterInView(entry.isIntersecting), {
      rootMargin: '0px 0px 84px 0px',
    });
    observer.observe(footer);
    return () => observer.disconnect();
    // The footer leaves the page during a test and is a new element afterwards.
  }, [immersive]);
  const visible = !heroCtaInView && !formInView && !menuOpen && !footerInView;

  // A running test has the screen to itself.
  if (immersive) return null;

  return (
    <>
      <aside aria-label={ACTION_BAR_COPY.label} className={styles.bar} data-visible={visible}>
        <HomeSectionLink href={whatsapp.target === '_blank' ? whatsapp.href : destinationHref(DESTINATIONS.contact)} target={whatsapp.target} rel="noopener" className={styles.whatsapp}>
          {whatsapp.actionLabel}
        </HomeSectionLink>
        <a href={DESTINATIONS.instagram.href} target={DESTINATIONS.instagram.target} rel={DESTINATIONS.instagram.rel} className={styles.instagram}>
          {ACTION_BAR_COPY.instagram}
        </a>
      </aside>
    </>
  );
}
