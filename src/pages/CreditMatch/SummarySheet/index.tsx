import {
  formatCredits,
  safeExternalUrl,
  type ProgrammeContext,
  type WorksheetSummary,
} from '@/utils/creditMatch';

import { CREDIT_MATCH_COPY } from '../data';
import styles from './styles.module.scss';

function ModuleReferenceDisplay({ raw }: { raw: string }) {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const externalUrl = safeExternalUrl(trimmed);

  return (
    <span className={styles.moduleRefLine}>
      {CREDIT_MATCH_COPY.summary.moduleRefPrefix}{' '}
      {externalUrl ? (
        <a href={externalUrl} target="_blank" rel="noopener">
          {trimmed}
        </a>
      ) : (
        <span>{trimmed}</span>
      )}
    </span>
  );
}

interface SummarySheetProps {
  context: ProgrammeContext;
  summary: WorksheetSummary;
}

export default function SummarySheet({ context, summary }: SummarySheetProps) {
  const universityText = context.university.trim();
  const programmeText = context.programme.trim();
  const programmeUrlText = context.programmeUrl.trim();
  const safeProgrammeUrl = safeExternalUrl(programmeUrlText);
  const hasContext = Boolean(universityText || programmeText || programmeUrlText);

  return (
    <section
      aria-labelledby="credit-match-summary-heading"
      className={styles.summaryPanel}
      data-testid="credit-match-summary"
    >
      <div className={styles.summaryHead}>
        <h2 id="credit-match-summary-heading" className={styles.panelTitle}>
          {CREDIT_MATCH_COPY.summary.heading}
        </h2>
        <p className={styles.totalsLine}>
          {CREDIT_MATCH_COPY.summary.totalsLine(
            summary.areas.length,
            summary.courses.length,
            formatCredits(summary.totalMappedCredits),
            formatCredits(summary.totalTranscriptCredits),
          )}
        </p>
      </div>

      <p className={styles.disclaimer} data-testid="worksheet-disclaimer">
        {CREDIT_MATCH_COPY.summary.disclaimer}
      </p>

      {hasContext ? (
        <dl className={styles.contextSummary} data-testid="programme-context-summary">
          {universityText ? (
            <div className={styles.contextPair}>
              <dt>{CREDIT_MATCH_COPY.summary.contextLabels.university}</dt>
              <dd>{universityText}</dd>
            </div>
          ) : null}
          {programmeText ? (
            <div className={styles.contextPair}>
              <dt>{CREDIT_MATCH_COPY.summary.contextLabels.programme}</dt>
              <dd>{programmeText}</dd>
            </div>
          ) : null}
          {programmeUrlText ? (
            <div className={styles.contextPair}>
              <dt>{CREDIT_MATCH_COPY.summary.contextLabels.programmeUrl}</dt>
              <dd>
                {safeProgrammeUrl ? (
                  <a href={safeProgrammeUrl} target="_blank" rel="noopener">
                    {programmeUrlText}
                  </a>
                ) : (
                  programmeUrlText
                )}
              </dd>
            </div>
          ) : null}
        </dl>
      ) : null}

      {summary.areas.length === 0 ? (
        <p className={styles.emptyHint}>{CREDIT_MATCH_COPY.summary.emptyTable}</p>
      ) : (
        <table
          className={styles.summaryTable}
          aria-labelledby="credit-match-summary-heading"
          data-testid="area-summary-table"
        >
          <thead>
            <tr>
              <th scope="col">{CREDIT_MATCH_COPY.summary.tableColumns.area}</th>
              <th scope="col">{CREDIT_MATCH_COPY.summary.tableColumns.required}</th>
              <th scope="col">{CREDIT_MATCH_COPY.summary.tableColumns.mapped}</th>
              <th scope="col">{CREDIT_MATCH_COPY.summary.tableColumns.courses}</th>
            </tr>
          </thead>
          <tbody>
            {summary.areas.map((areaItem) => {
              const requiredDisplay =
                areaItem.parsedRequiredCredits !== null
                  ? formatCredits(areaItem.parsedRequiredCredits)
                  : areaItem.area.requiredCredits.trim();

              return (
                <tr key={areaItem.area.id} className={styles.summaryRow}>
                  <th scope="row" className={styles.areaCell}>
                    {areaItem.area.name}
                  </th>
                  <td className={styles.numberCell}>
                    <span aria-hidden="true" className={styles.mobileCellLabel}>
                      {CREDIT_MATCH_COPY.summary.mobileLabels.required}
                    </span>
                    {requiredDisplay}
                  </td>
                  <td className={styles.numberCell}>
                    <span aria-hidden="true" className={styles.mobileCellLabel}>
                      {CREDIT_MATCH_COPY.summary.mobileLabels.mapped}
                    </span>
                    {formatCredits(areaItem.mappedCredits)}
                  </td>
                  <td className={styles.coursesCell}>
                    {areaItem.mappedCourses.length === 0 ? (
                      <span className={styles.unmappedNote}>
                        {CREDIT_MATCH_COPY.summary.noMappedCourses}
                      </span>
                    ) : (
                      <ul className={styles.mappedCourseList}>
                        {areaItem.mappedCourses.map((mapped) => {
                          const totalStr =
                            mapped.transcriptCredits !== null
                              ? formatCredits(mapped.transcriptCredits)
                              : null;
                          return (
                            <li key={mapped.courseId} className={styles.mappedCourseItem}>
                              <div className={styles.mappedCourseLine}>
                                <strong>{mapped.title}</strong>
                                <span className={styles.courseSharePill}>
                                  {CREDIT_MATCH_COPY.summary.courseShareBadge(
                                    formatCredits(mapped.mappedCredits),
                                    totalStr,
                                    mapped.isPartialOrSplit,
                                  )}
                                </span>
                              </div>
                              <ModuleReferenceDisplay raw={mapped.moduleRef} />
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}

      <div className={styles.unmappedGrid}>
        <section
          aria-labelledby="unmapped-areas-heading"
          className={styles.unmappedCard}
          data-testid="unmapped-areas"
        >
          <h3 id="unmapped-areas-heading" className={styles.unmappedHeading}>
            {CREDIT_MATCH_COPY.summary.unmappedAreas.heading}
          </h3>
          <p className={styles.unmappedLead}>{CREDIT_MATCH_COPY.summary.unmappedAreas.lead}</p>
          {summary.areas.length === 0 ? (
            <p className={styles.emptyHint}>
              {CREDIT_MATCH_COPY.summary.unmappedAreas.emptyNoAreas}
            </p>
          ) : summary.unmappedAreas.length === 0 ? (
            <p className={styles.emptyHint}>{CREDIT_MATCH_COPY.summary.unmappedAreas.none}</p>
          ) : (
            <ul className={styles.unmappedList}>
              {summary.unmappedAreas.map((item) => {
                const reqStr =
                  item.parsedRequiredCredits !== null
                    ? formatCredits(item.parsedRequiredCredits)
                    : item.area.requiredCredits.trim();
                return (
                  <li key={item.area.id}>
                    <strong>{item.area.name}</strong>{' '}
                    <span className={styles.unmappedCredits}>
                      ({CREDIT_MATCH_COPY.summary.unmappedAreas.itemCredits(reqStr)})
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section
          aria-labelledby="unmapped-courses-heading"
          className={styles.unmappedCard}
          data-testid="unmapped-courses"
        >
          <h3 id="unmapped-courses-heading" className={styles.unmappedHeading}>
            {CREDIT_MATCH_COPY.summary.unmappedCourses.heading}
          </h3>
          <p className={styles.unmappedLead}>{CREDIT_MATCH_COPY.summary.unmappedCourses.lead}</p>
          {summary.courses.length === 0 ? (
            <p className={styles.emptyHint}>
              {CREDIT_MATCH_COPY.summary.unmappedCourses.emptyNoCourses}
            </p>
          ) : summary.unmappedCourses.length === 0 ? (
            <p className={styles.emptyHint}>{CREDIT_MATCH_COPY.summary.unmappedCourses.none}</p>
          ) : (
            <ul className={styles.unmappedList}>
              {summary.unmappedCourses.map((item) => {
                const credStr =
                  item.parsedCredits !== null
                    ? formatCredits(item.parsedCredits)
                    : item.course.credits.trim();
                return (
                  <li key={item.course.id}>
                    <div>
                      <strong>{item.course.title}</strong>{' '}
                      <span className={styles.unmappedCredits}>
                        ({CREDIT_MATCH_COPY.summary.unmappedCourses.itemCredits(credStr)})
                      </span>
                    </div>
                    {item.mappingNeedsCorrection ? (
                      <span className={styles.unmappedCredits}>
                        {CREDIT_MATCH_COPY.summary.unmappedCourses.needsCorrection}
                      </span>
                    ) : null}
                    <ModuleReferenceDisplay raw={item.course.moduleRef} />
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </section>
  );
}
