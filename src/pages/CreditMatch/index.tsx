import { Badge } from '@mantine/core';
import { useState } from 'react';

import ContentContainer from '@/components/ContentContainer';
import { useInlineConfirm } from '@/components/InlineConfirm/useInlineConfirm';
import PageHeader from '@/components/PageHeader';
import { useSettleHashScroll } from '@/hooks/useSettleHashScroll';
import { SECTIONS } from '@/utils/constants';
import {
  addCourse,
  addSubjectArea,
  buildCreditMatchCsv,
  creditMatchCsvFilename,
  removeCourse,
  removeSubjectArea,
  setContextField,
  setCourseAreaCredits,
  summariseWorksheet,
  toggleCourseArea,
  updateCourseField,
  updateSubjectArea,
  worksheetDraft,
  type CourseEntry,
  type CreditMatchWorksheet,
  type ProgrammeContext,
  type SubjectAreaEntry,
} from '@/utils/creditMatch';
import { downloadBrowserFile } from '@/utils/browserFile';
import { focusFieldById } from '@/utils/focus';
import { useSharedDraft } from '@/utils/useSharedDraft';

import CoursesPanel from './CoursesPanel';
import ProgrammeContextPanel from './ProgrammeContextPanel';
import SourcesPanel from './SourcesPanel';
import SubjectAreasPanel from './SubjectAreasPanel';
import SummarySheet from './SummarySheet';
import Toolbar from './Toolbar';
import { CREDIT_MATCH_COPY, CREDIT_MATCH_CSV_COPY } from './data';
import styles from './styles.module.scss';

export default function CreditMatch() {
  useSettleHashScroll();

  const { value: worksheet, change, clear, failed: storageFailed, conflict, useSaved: acceptSaved, keepMine } =
    useSharedDraft(worksheetDraft);
  const [announcement, setAnnouncement] = useState('');
  const [resetKey, setResetKey] = useState(0);

  const {
    basis: clearBasis,
    open: confirmingClear,
    triggerRef: clearButtonRef,
    cancelRef: cancelClearRef,
    openConfirm: openClearConfirm,
    closeConfirm: closeClearConfirm,
  } = useInlineConfirm<CreditMatchWorksheet>();

  const summary = summariseWorksheet(worksheet);

  const applyChange = (apply: (current: CreditMatchWorksheet) => CreditMatchWorksheet) => {
    setAnnouncement('');
    void change(apply(worksheet));
  };

  const handleContextChange = (field: keyof ProgrammeContext, value: string) => {
    applyChange((current) => setContextField(current, field, value));
  };

  const handleAddArea = (name: string, requiredCredits: string) => {
    applyChange((current) => addSubjectArea(current, name, requiredCredits));
  };

  const handleUpdateArea = (
    areaId: string,
    patch: Partial<Pick<SubjectAreaEntry, 'name' | 'requiredCredits'>>,
  ) => {
    applyChange((current) => updateSubjectArea(current, areaId, patch));
  };

  const handleRemoveArea = (areaId: string) => {
    applyChange((current) => removeSubjectArea(current, areaId));
    focusFieldById('cm-new-area-name');
  };

  const handleAddCourse = (draft: {
    title: string;
    credits: string;
    moduleRef: string;
    areaIds: readonly string[];
  }) => {
    applyChange((current) => addCourse(current, draft));
  };

  const handleUpdateCourseField = (
    courseId: string,
    field: keyof Pick<CourseEntry, 'title' | 'credits' | 'moduleRef'>,
    value: string,
  ) => {
    applyChange((current) => updateCourseField(current, courseId, field, value));
  };

  const handleToggleCourseArea = (courseId: string, areaId: string) => {
    applyChange((current) => toggleCourseArea(current, courseId, areaId));
  };

  const handleSetCourseAreaCredits = (courseId: string, areaId: string, credits: string) => {
    applyChange((current) => setCourseAreaCredits(current, courseId, areaId, credits));
  };

  const handleRemoveCourse = (courseId: string) => {
    applyChange((current) => removeCourse(current, courseId));
    focusFieldById('cm-new-course-title');
  };

  const handleClearEntries = async () => {
    if (!clearBasis) return;
    closeClearConfirm();
    const result = await clear(clearBasis);
    if (result === 'conflict') {
      setAnnouncement('');
      return;
    }
    setResetKey((key) => key + 1);
    setAnnouncement(
      result === 'saved' ? CREDIT_MATCH_COPY.toolbar.clearedAnnouncement : CREDIT_MATCH_COPY.toolbar.clearFailedAnnouncement,
    );
  };

  const handleDownloadCsv = () => {
    const csvContent = buildCreditMatchCsv(worksheet, summary, CREDIT_MATCH_CSV_COPY);
    const filename = creditMatchCsvFilename(worksheet.context.programme);
    // The byte order mark makes Excel read umlauts and the euro sign as UTF-8.
    const byteOrderMark = String.fromCharCode(0xfeff);
    downloadBrowserFile(filename, `${byteOrderMark}${csvContent}`, 'text/csv;charset=utf-8');
    setAnnouncement(CREDIT_MATCH_COPY.toolbar.downloadedAnnouncement(filename));
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <main id="main-content" tabIndex={-1}>
      <section id={SECTIONS.top} className={styles.section}>
        <ContentContainer width="wide">
          <PageHeader
            title={CREDIT_MATCH_COPY.title}
            introduction={CREDIT_MATCH_COPY.lede}
            variant="compact"
            leading={
              <div className={styles.headerLead}>
                <p className={styles.word}>
                  <span lang="de" className={styles.wordGerman}>
                    {CREDIT_MATCH_COPY.german.word}
                  </span>
                  <span className={styles.wordMeaning}>{CREDIT_MATCH_COPY.german.meaning}</span>
                </p>
                <div className={styles.badges}>
                  {CREDIT_MATCH_COPY.badges.map((badge, index) => (
                    <Badge
                      key={badge}
                      className={styles.badge}
                      data-tone={index === 0 ? 'green' : undefined}
                    >
                      {badge}
                    </Badge>
                  ))}
                </div>
              </div>
            }
          />

          <div className={styles.stack}>
            <Toolbar
              announcement={announcement}
              storageFailed={storageFailed}
              conflict={conflict}
              confirmingClear={confirmingClear}
              clearButtonRef={clearButtonRef}
              cancelClearRef={cancelClearRef}
              onDownloadCsv={handleDownloadCsv}
              onPrint={handlePrint}
              onOpenClear={() => openClearConfirm(worksheet)}
              onConfirmClear={handleClearEntries}
              onCancelClear={() => closeClearConfirm()}
              onUseSaved={() => {
                setAnnouncement('');
                acceptSaved();
              }}
              onKeepMine={keepMine}
            />

            <ProgrammeContextPanel context={worksheet.context} onChange={handleContextChange} />

            <SubjectAreasPanel
              key={`areas-${resetKey}`}
              areas={summary.areas}
              onAddArea={handleAddArea}
              onUpdateArea={handleUpdateArea}
              onRemoveArea={handleRemoveArea}
            />

            <CoursesPanel
              key={`courses-${resetKey}`}
              areas={worksheet.areas}
              courses={summary.courses}
              onAddCourse={handleAddCourse}
              onUpdateCourseField={handleUpdateCourseField}
              onToggleCourseArea={handleToggleCourseArea}
              onSetCourseAreaCredits={handleSetCourseAreaCredits}
              onRemoveCourse={handleRemoveCourse}
            />

            <SummarySheet context={worksheet.context} summary={summary} />

            <SourcesPanel />
          </div>
        </ContentContainer>
      </section>
    </main>
  );
}
