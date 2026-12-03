import { useSettleHashScroll } from '@/hooks/useSettleHashScroll';

import CommunityIntro from './CommunityIntro';
import Contact from '@/components/Contact';
import Faq from './Faq';
import Fees from './Fees';
import Hero from './Hero';
import Housing from './Housing';
import Journey from './Journey';
import Mentors from './Mentors';
import Sop from './Sop';
import ToolsInvitation from './ToolsInvitation';

export default function Home() {
  useSettleHashScroll();

  return (
    <main id="main-content" tabIndex={-1}>
      <Hero />
      <Fees />
      <Journey />
      <Housing />
      <CommunityIntro />
      <Mentors />
      <Sop />
      <Faq />
      <Contact />
      <ToolsInvitation />
    </main>
  );
}
