import { useState } from 'react';
import { Link } from 'react-router';

import ContentContainer from '@/components/ContentContainer';
import HomeSectionLink from '@/components/HomeSectionLink';
import { useInlineConfirm } from '@/components/InlineConfirm/useInlineConfirm';
import PageHeader from '@/components/PageHeader';
import { useSettleHashScroll } from '@/hooks/useSettleHashScroll';
import { SECTIONS, hashLink } from '@/utils/constants';
import { requirementsHref } from '@/utils/requirements/topics';
import { siteConfig } from '@/utils/siteConfig';
import {
  analyseOutline,
  clipPartText,
  isOutlineEmpty,
  sopOutlineDraft,
  type SopOutlineEntries,
  type SopPartId,
} from '@/utils/sopPlanner';
import { useSharedDraft } from '@/utils/useSharedDraft';

import MentoringBand from './MentoringBand';
import PartCard from './PartCard';
import SummarySidebar from './SummarySidebar';
import {
  SOP_PARTS,
  SOP_PLANNER_COPY,
  STOCK_PHRASES,
  formatPrintSummaryLine,
} from './data';
import styles from './styles.module.scss';

export default function SopPlanner() {
  useSettleHashScroll();

  const {
    value: entries,
    change,
    clear,
    conflict,
    failed: storageFailed,
    useSaved: acceptSaved,
    keepMine,
  } = useSharedDraft(sopOutlineDraft);
  const [statusAnnouncement, setStatusAnnouncement] = useState('');

  const {
    basis: clearBasis,
    open: confirmingClear,
    triggerRef: clearButtonRef,
    cancelRef: cancelClearRef,
    openConfirm: openClearConfirm,
    closeConfirm: closeClearConfirm,
  } = useInlineConfirm<SopOutlineEntries>();

  const analysis = analyseOutline(entries, STOCK_PHRASES);
  const hasAnyText = !isOutlineEmpty(entries);

  const handlePartChange = (partId: SopPartId, value: string) => {
    setStatusAnnouncement('');
    void change({ ...entries, [partId]: clipPartText(value) });
  };

  const handleConfirmClear = async () => {
    if (!clearBasis) return;
    closeClearConfirm();
    const result = await clear(clearBasis);
    setStatusAnnouncement({
      saved: SOP_PLANNER_COPY.clearedAnnouncement,
      failed: SOP_PLANNER_COPY.clearFailedAnnouncement,
      conflict: '',
    }[result]);
  };

  const mentoringFacts = [
    ...SOP_PLANNER_COPY.mentoring.facts,
    SOP_PLANNER_COPY.mentoring.places(siteConfig.intake),
  ];

  return (
    <main id="main-content" tabIndex={-1} className={styles.page}>
      <section id={SECTIONS.top} className={styles.topSection}>
        <ContentContainer width="wide">
          <PageHeader
            variant="compact"
            title={SOP_PLANNER_COPY.title}
            introduction={SOP_PLANNER_COPY.lede}
            leading={(
              <div className={styles.badges}>
                {SOP_PLANNER_COPY.badges.map((badge, index) => (
                  <span
                    key={badge}
                    className={styles.badge}
                    data-tone={index === 0 ? 'green' : undefined}
                  >
                    {badge}
                  </span>
                ))}
              </div>
            )}
          />

          <div className={styles.contextBar}>
            <p className={styles.contextText}>{SOP_PLANNER_COPY.contextNote}</p>
            <div className={styles.contextLinks}>
              <HomeSectionLink href={hashLink(SECTIONS.sop)} className={styles.inlineLink}>
                <span>{SOP_PLANNER_COPY.homeSopLinkLabel}</span>
                <span aria-hidden="true">→</span>
              </HomeSectionLink>
              <Link to={requirementsHref('documents')} className={styles.inlineLink}>
                <span>{SOP_PLANNER_COPY.documentsLinkLabel}</span>
                <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>

          <p className={styles.printSummaryLine}>
            {formatPrintSummaryLine(analysis.totalWords)}
          </p>

          <div className={styles.workbench}>
            <div className={styles.outlineColumn}>
              <div className={styles.outlineHead}>
                <h2 className={styles.outlineHeading}>
                  <span lang="de" className={styles.kickerDe}>
                    {SOP_PLANNER_COPY.outlineKicker.de}
                  </span>{' '}
                  <span>{SOP_PLANNER_COPY.outlineKicker.en}</span>
                </h2>
              </div>

              <div className={styles.partsList}>
                {SOP_PARTS.map((part, index) => (
                  <PartCard
                    key={part.id}
                    part={part}
                    number={index + 1}
                    value={entries[part.id]}
                    analysis={analysis.parts[part.id]}
                    onChange={handlePartChange}
                  />
                ))}
              </div>
            </div>

            <SummarySidebar
              analysis={analysis}
              hasAnyText={hasAnyText}
              conflict={conflict}
              storageFailed={storageFailed}
              statusAnnouncement={statusAnnouncement}
              confirmingClear={confirmingClear}
              clearButtonRef={clearButtonRef}
              cancelClearRef={cancelClearRef}
              onUseSaved={() => {
                setStatusAnnouncement('');
                acceptSaved();
              }}
              onKeepMine={() => {
                setStatusAnnouncement('');
                keepMine();
              }}
              onPrint={() => window.print()}
              onOpenClear={() => openClearConfirm(entries)}
              onConfirmClear={handleConfirmClear}
              onCancelClear={() => closeClearConfirm()}
            />
          </div>
        </ContentContainer>
      </section>

      <MentoringBand facts={mentoringFacts} />
    </main>
  );
}
