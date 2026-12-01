import { useEffect, useState } from 'react';
import { Link } from 'react-router';

import ContentContainer from '@/components/ContentContainer';
import { useInlineConfirm } from '@/components/InlineConfirm/useInlineConfirm';
import PageHeader from '@/components/PageHeader';
import SourceNote from '@/components/SourceNote';
import { useSettleHashScroll } from '@/hooks/useSettleHashScroll';
import {
  applicationPlanDraft,
  buildIcsCalendar,
  buildPlanCsv,
  sortProgrammesByUpcomingDate,
  todayIsoLocal,
  type DocumentStatus,
  type PlanDateEntry,
  type PlanDocumentItem,
  type PlannedProgramme,
} from '@/utils/applicationPlan';
import { downloadBrowserFile } from '@/utils/browserFile';
import { SECTIONS } from '@/utils/constants';
import { createItemId } from '@/utils/createItemId';
import { focusFieldById } from '@/utils/focus';
import { mergeDraft } from '@/utils/mergeDraft';
import { useSharedDraft } from '@/utils/useSharedDraft';

import AddProgrammeForm from './AddProgrammeForm';
import PlanToolbar from './PlanToolbar';
import ProgrammeCard from './ProgrammeCard';
import { APPLICATION_PLAN_COPY, ROUTE_LABELS } from './data';
import type { ProgrammeDraftValues } from './types';
import styles from './styles.module.scss';

export default function ApplicationPlan() {
  useSettleHashScroll();

  const { value: programmes, change, clear, failed, discarded, conflict, useSaved: acceptSaved, keepMine } =
    useSharedDraft<PlannedProgramme[]>(applicationPlanDraft);
  const [today, setToday] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [removalBases, setRemovalBases] = useState(new Map<string, PlannedProgramme>());
  const [addFormKey, setAddFormKey] = useState(0);

  const {
    basis: clearBasis,
    open: confirmingClear,
    triggerRef: clearButtonRef,
    cancelRef: cancelClearRef,
    openConfirm: openClearConfirm,
    closeConfirm: closeClearConfirm,
  } = useInlineConfirm<PlannedProgramme[]>();

  useEffect(() => {
    let clockTimer: number | undefined;
    const updateToday = () => {
      window.clearTimeout(clockTimer);
      const now = new Date();
      setToday(todayIsoLocal(now));
      const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      clockTimer = window.setTimeout(updateToday, midnight.getTime() - now.getTime());
    };
    updateToday();
    window.addEventListener('focus', updateToday);
    return () => {
      window.clearTimeout(clockTimer);
      window.removeEventListener('focus', updateToday);
    };
  }, []);

  const commitProgrammes = (next: PlannedProgramme[], nextMessage?: string, basis = programmes) => {
    // An open confirmation follows intentional edits in this tab. An edit
    // adopted from another tab still needs a separate decision before deletion.
    if (removalBases.size) {
      const updated = new Map(removalBases);
      for (const [id, opening] of removalBases) {
        const before = basis.find((item) => item.id === id);
        const after = next.find((item) => item.id === id);
        if (!after) updated.delete(id);
        else if (before && before !== after) updated.set(id, mergeDraft(before, after, opening).value);
      }
      setRemovalBases(updated);
    }
    void change(next, basis);
    setStatusMessage(nextMessage ?? '');
  };

  const sortedProgrammes = sortProgrammesByUpcomingDate(programmes, today);
  const totalDates = programmes.reduce((sum, programme) => sum + programme.dates.length, 0);

  const handleAddProgramme = (values: ProgrammeDraftValues) => {
    const created: PlannedProgramme = {
      id: createItemId('prog'),
      name: values.name.trim(),
      university: values.university.trim(),
      url: values.url.trim(),
      route: values.route,
      dates: [],
      documents: [],
    };
    commitProgrammes([...programmes, created], APPLICATION_PLAN_COPY.statusMessages.programmeAdded(created.name));
  };

  const handleUpdateDetails = (id: string, details: ProgrammeDraftValues, basis: PlannedProgramme[]) => {
    const next = basis.map((programme) =>
      programme.id === id ? { ...programme, ...details } : programme,
    );
    commitProgrammes(next, APPLICATION_PLAN_COPY.statusMessages.programmeUpdated(details.name), basis);
  };

  const handleToggleRemoval = (programme: PlannedProgramme, open: boolean) => {
    const updated = new Map(removalBases);
    if (open) updated.set(programme.id, programme);
    else updated.delete(programme.id);
    setRemovalBases(updated);
  };

  const handleRemoveProgramme = (opening: PlannedProgramme) => {
    const basis = programmes.map((programme) => programme.id === opening.id ? opening : programme);
    commitProgrammes(
      basis.filter((programme) => programme.id !== opening.id),
      APPLICATION_PLAN_COPY.statusMessages.programmeRemoved(opening.name),
      basis,
    );
    focusFieldById('plan-programme-name');
  };

  const handleAddDate = (programmeId: string, entry: PlanDateEntry) => {
    const next = programmes.map((programme) =>
      programme.id === programmeId ? { ...programme, dates: [...programme.dates, entry] } : programme,
    );
    commitProgrammes(next);
  };

  const handleRemoveDate = (programmeId: string, dateId: string) => {
    const next = programmes.map((programme) =>
      programme.id === programmeId
        ? { ...programme, dates: programme.dates.filter((entry) => entry.id !== dateId) }
        : programme,
    );
    commitProgrammes(next);
  };

  const handleAddDocument = (programmeId: string, item: PlanDocumentItem) => {
    const next = programmes.map((programme) =>
      programme.id === programmeId ? { ...programme, documents: [...programme.documents, item] } : programme,
    );
    commitProgrammes(next);
  };

  const handleSetDocumentStatus = (programmeId: string, docId: string, status: DocumentStatus) => {
    const next = programmes.map((programme) =>
      programme.id === programmeId
        ? {
            ...programme,
            documents: programme.documents.map((doc) => (doc.id === docId ? { ...doc, status } : doc)),
          }
        : programme,
    );
    commitProgrammes(next);
  };

  const handleRemoveDocument = (programmeId: string, docId: string) => {
    const next = programmes.map((programme) =>
      programme.id === programmeId
        ? { ...programme, documents: programme.documents.filter((doc) => doc.id !== docId) }
        : programme,
    );
    commitProgrammes(next);
  };

  const handleClearEntries = async () => {
    if (!clearBasis) return;
    closeClearConfirm();
    setRemovalBases(new Map());
    const result = await clear(clearBasis);
    if (result === 'conflict') {
      setStatusMessage('');
      return;
    }
    setAddFormKey((key) => key + 1);
    setStatusMessage(result === 'saved'
      ? APPLICATION_PLAN_COPY.statusMessages.cleared
      : APPLICATION_PLAN_COPY.statusMessages.clearFailed);
  };

  const handleDownloadIcs = () => {
    if (totalDates === 0) {
      setStatusMessage(APPLICATION_PLAN_COPY.statusMessages.icsNoDates);
      return;
    }
    const calendar = buildIcsCalendar(sortedProgrammes, {
      now: new Date(),
      formatSummary: APPLICATION_PLAN_COPY.exports.icsSummary,
      formatDescription: APPLICATION_PLAN_COPY.exports.icsDescription,
    });
    downloadBrowserFile(
      APPLICATION_PLAN_COPY.toolbar.icsFilename,
      calendar,
      'text/calendar;charset=utf-8',
    );
    setStatusMessage(APPLICATION_PLAN_COPY.statusMessages.icsDownloaded);
  };

  const handleDownloadCsv = () => {
    if (sortedProgrammes.length === 0) {
      setStatusMessage(APPLICATION_PLAN_COPY.statusMessages.csvNoProgrammes);
      return;
    }
    const csv = buildPlanCsv(sortedProgrammes, {
      headers: APPLICATION_PLAN_COPY.exports.csvHeaders,
      routeLabels: ROUTE_LABELS,
      referenceDate: today,
      formatDatePair: APPLICATION_PLAN_COPY.exports.formatDatePair,
    });
    // The byte order mark makes Excel read umlauts and the euro sign as UTF-8.
    const byteOrderMark = String.fromCharCode(0xfeff);
    downloadBrowserFile(APPLICATION_PLAN_COPY.toolbar.csvFilename, `${byteOrderMark}${csv}`, 'text/csv;charset=utf-8');
    setStatusMessage(APPLICATION_PLAN_COPY.statusMessages.csvDownloaded);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <main id="main-content" tabIndex={-1}>
      <section id={SECTIONS.top} className={styles.section}>
        <ContentContainer width="wide">
          <PageHeader
            title={APPLICATION_PLAN_COPY.title}
            introduction={APPLICATION_PLAN_COPY.lede}
            variant="compact"
            leading={
              <div className={styles.badges}>
                {APPLICATION_PLAN_COPY.badges.map((badge, index) => (
                  <span key={badge} className={styles.badge} data-tone={index === 0 ? 'green' : undefined}>
                    {badge}
                  </span>
                ))}
              </div>
            }
          />

          <details className={styles.guidanceCard}>
            <summary className={styles.guidanceSummary}>{APPLICATION_PLAN_COPY.guidance.summary}</summary>
            <div className={styles.guidanceBody}>
              <p className={styles.guidanceText}>
                {APPLICATION_PLAN_COPY.guidance.uniAssist}{' '}
                <SourceNote source={APPLICATION_PLAN_COPY.guidance.uniAssistSource} />
              </p>
              <p className={styles.guidanceText}>
                {APPLICATION_PLAN_COPY.guidance.vpd}{' '}
                <SourceNote source={APPLICATION_PLAN_COPY.guidance.vpdSource} />
              </p>
              <p className={styles.guidanceText}>{APPLICATION_PLAN_COPY.guidance.datesNote}</p>
              <p className={styles.guidanceLinks}>
                <span>{APPLICATION_PLAN_COPY.guidance.guideLinksPrefix}</span>
                <Link to={APPLICATION_PLAN_COPY.guidance.applyingLinkHref} className={styles.inlineGuideLink}>
                  {APPLICATION_PLAN_COPY.guidance.applyingLinkLabel}
                </Link>
                <Link to={APPLICATION_PLAN_COPY.guidance.deadlinesLinkHref} className={styles.inlineGuideLink}>
                  {APPLICATION_PLAN_COPY.guidance.deadlinesLinkLabel}
                </Link>
              </p>
            </div>
          </details>

          <PlanToolbar
            failed={failed}
            discarded={discarded}
            conflict={conflict}
            statusMessage={statusMessage}
            confirmingClear={confirmingClear}
            clearButtonRef={clearButtonRef}
            cancelClearRef={cancelClearRef}
            onDownloadIcs={handleDownloadIcs}
            onDownloadCsv={handleDownloadCsv}
            onPrint={handlePrint}
            onOpenClear={() => openClearConfirm(programmes)}
            onConfirmClear={handleClearEntries}
            onCancelClear={() => closeClearConfirm()}
            onUseSaved={() => {
              setStatusMessage('');
              acceptSaved();
            }}
            onKeepMine={keepMine}
          />

          <div className={styles.workbench}>
            <AddProgrammeForm key={addFormKey} onAdd={handleAddProgramme} />

            <div className={styles.planColumn}>
              <div className={styles.planHead}>
                <h2 className={styles.sectionHeading}>{APPLICATION_PLAN_COPY.plan.heading}</h2>
                <p className={styles.paperSub}>{APPLICATION_PLAN_COPY.plan.sortNote}</p>
                <p className={styles.printNote}>{APPLICATION_PLAN_COPY.plan.printNote}</p>
              </div>

              {sortedProgrammes.length > 0 ? (
                <ol className={styles.programmeList}>
                  {sortedProgrammes.map((programme, index) => (
                    <ProgrammeCard
                      key={programme.id}
                      programme={programme}
                      programmes={programmes}
                      order={index + 1}
                      referenceDate={today}
                      removalBasis={removalBases.get(programme.id)}
                      onToggleRemoval={handleToggleRemoval}
                      onUpdateDetails={handleUpdateDetails}
                      onRemoveProgramme={handleRemoveProgramme}
                      onAddDate={handleAddDate}
                      onRemoveDate={handleRemoveDate}
                      onAddDocument={handleAddDocument}
                      onSetDocumentStatus={handleSetDocumentStatus}
                      onRemoveDocument={handleRemoveDocument}
                    />
                  ))}
                </ol>
              ) : (
                <div className={styles.emptyCard}>
                  <h3 className={styles.emptyTitle}>{APPLICATION_PLAN_COPY.plan.emptyTitle}</h3>
                  <p className={styles.emptyBody}>{APPLICATION_PLAN_COPY.plan.emptyBody}</p>
                </div>
              )}
            </div>
          </div>
        </ContentContainer>
      </section>
    </main>
  );
}
