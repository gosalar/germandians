import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router';

import { useSettleHashScroll } from '@/hooks/useSettleHashScroll';
import { ROUTES } from '@/utils/constants';
import { FAQ_SECTIONS } from '@/utils/faqSections';

import CommunityIntro from './CommunityIntro';
import Contact from '@/components/Contact';
import Faq from './Faq';
import Fees from './Fees';
import Hero from './Hero';
import Housing from './Housing';
import Journey from './Journey';
import LearnGermanIntro from './LearnGermanIntro';
import Mentors from './Mentors';
import Sop from './Sop';
import ToolsInvitation from './ToolsInvitation';

/** Home once had a fees answer with this id. Shared links and bookmarks may still use it. */
const OLD_FEES_ANSWER_HASH = '#faq-fees';

export default function Home() {
  const { hash } = useLocation();
  const navigate = useNavigate();
  useSettleHashScroll();

  // Hashes are not sent to the server, so the redirect waits until the page has mounted.
  useEffect(() => {
    if (hash === OLD_FEES_ANSWER_HASH) {
      navigate({ pathname: ROUTES.faq, hash: `#${FAQ_SECTIONS.writtenQuote}` }, { replace: true });
    }
  }, [hash, navigate]);

  return (
    <main id="main-content" tabIndex={-1}>
      <Hero />
      <Fees />
      <Journey />
      <Housing />
      <CommunityIntro />
      <LearnGermanIntro />
      <Mentors />
      <Sop />
      <Faq />
      <Contact />
      <ToolsInvitation />
    </main>
  );
}
