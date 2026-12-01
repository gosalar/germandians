import { Button, Checkbox, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';

import {
  CREDIT_INPUT_LENGTHS,
  formatCredits,
  parseCreditNumber,
  type CourseEntry,
  type CourseSummary,
  type SubjectAreaEntry,
} from '@/utils/creditMatch';
import { focusFieldById } from '@/utils/focus';

import { CREDIT_MATCH_COPY } from '../data';
import styles from './styles.module.scss';

interface CourseDraftValues {
  title: string;
  credits: string;
  moduleRef: string;
  areaIds: string[];
}

const COURSE_VALIDATE = {
  title: (value: string) => (value.trim() ? null : CREDIT_MATCH_COPY.courses.errors.missingTitle),
  credits: (value: string) => {
    const parsed = parseCreditNumber(value);
    return parsed !== null && parsed > 0 ? null : CREDIT_MATCH_COPY.courses.errors.invalidCredits;
  },
};

interface CoursesPanelProps {
  areas: readonly SubjectAreaEntry[];
  courses: readonly CourseSummary[];
  onAddCourse: (draft: {
    title: string;
    credits: string;
    moduleRef: string;
    areaIds: readonly string[];
  }) => void;
  onUpdateCourseField: (
    courseId: string,
    field: keyof Pick<CourseEntry, 'title' | 'credits' | 'moduleRef'>,
    value: string,
  ) => void;
  onToggleCourseArea: (courseId: string, areaId: string) => void;
  onSetCourseAreaCredits: (courseId: string, areaId: string, credits: string) => void;
  onRemoveCourse: (courseId: string) => void;
}

export default function CoursesPanel({
  areas,
  courses,
  onAddCourse,
  onUpdateCourseField,
  onToggleCourseArea,
  onSetCourseAreaCredits,
  onRemoveCourse,
}: CoursesPanelProps) {
  const courseForm = useForm<CourseDraftValues>({
    mode: 'controlled',
    initialValues: { title: '', credits: '', moduleRef: '', areaIds: [] },
    validate: COURSE_VALIDATE,
  });

  const toggleDraftArea = (areaId: string) => {
    const next = courseForm.values.areaIds.includes(areaId)
      ? courseForm.values.areaIds.filter((id) => id !== areaId)
      : [...courseForm.values.areaIds, areaId];
    courseForm.setFieldValue('areaIds', next);
  };

  return (
    <section aria-labelledby="credit-match-courses-heading" className={styles.panel}>
      <div className={styles.panelHead}>
        <h2 id="credit-match-courses-heading" className={styles.panelTitle}>
          {CREDIT_MATCH_COPY.courses.heading}
        </h2>
        <p className={styles.panelDescription}>{CREDIT_MATCH_COPY.courses.description}</p>
      </div>

      <form
        noValidate
        aria-labelledby="add-course-form-heading"
        className={styles.addForm}
        onSubmit={(event) =>
          courseForm.onSubmit(
            (values) => {
              // Drop any area ticked in this draft that was removed before the course was added.
              const areaIds = values.areaIds.filter((id) => areas.some((area) => area.id === id));
              onAddCourse({
                title: values.title,
                credits: values.credits,
                moduleRef: values.moduleRef,
                areaIds,
              });
              courseForm.reset();
              focusFieldById('cm-new-course-title');
            },
            (errors) => {
              focusFieldById(errors.title ? 'cm-new-course-title' : 'cm-new-course-credits');
            },
          )(event)
        }
      >
        <h3 id="add-course-form-heading" className={styles.formHeading}>
          {CREDIT_MATCH_COPY.courses.addLegend}
        </h3>
        <div className={styles.addCourseFields}>
          <TextInput
            id="cm-new-course-title"
            maxLength={CREDIT_INPUT_LENGTHS.text}
            label={CREDIT_MATCH_COPY.courses.titleLabel}
            placeholder={CREDIT_MATCH_COPY.courses.titlePlaceholder}
            {...courseForm.getInputProps('title')}
          />
          <TextInput
            id="cm-new-course-credits"
            maxLength={CREDIT_INPUT_LENGTHS.credits}
            type="text"
            inputMode="decimal"
            label={CREDIT_MATCH_COPY.courses.creditsLabel}
            placeholder={CREDIT_MATCH_COPY.courses.creditsPlaceholder}
            {...courseForm.getInputProps('credits')}
          />
          <TextInput
            id="cm-new-course-module-ref"
            maxLength={CREDIT_INPUT_LENGTHS.link}
            label={CREDIT_MATCH_COPY.courses.moduleRefLabel}
            placeholder={CREDIT_MATCH_COPY.courses.moduleRefPlaceholder}
            {...courseForm.getInputProps('moduleRef')}
          />
        </div>

        <fieldset className={styles.mappingFieldset}>
          <legend className={styles.mappingLegend}>{CREDIT_MATCH_COPY.courses.draftAreasLegend}</legend>
          {areas.length === 0 ? (
            <p className={styles.emptyHint}>{CREDIT_MATCH_COPY.courses.noAreasHint}</p>
          ) : (
            <div className={styles.draftAreaChecks}>
              {areas.map((area, index) => (
                <div key={area.id} className={styles.checkboxOption}>
                  <Checkbox
                    id={`cm-draft-map-${area.id}`}
                    label={area.name.trim() || CREDIT_MATCH_COPY.areas.unnamed(index + 1)}
                    checked={courseForm.values.areaIds.includes(area.id)}
                    onChange={() => toggleDraftArea(area.id)}
                  />
                </div>
              ))}
            </div>
          )}
        </fieldset>

        <div className={styles.formActions}>
          <Button type="submit" variant="navy" size="md">
            {CREDIT_MATCH_COPY.courses.addButton}
          </Button>
        </div>
      </form>

      {courses.length === 0 ? (
        <p className={styles.emptyHint}>{CREDIT_MATCH_COPY.courses.empty}</p>
      ) : (
        <ul aria-label={CREDIT_MATCH_COPY.courses.listLabel} className={styles.entryList}>
          {courses.map((courseItem, index) => {
            const resolvedByAreaId = new Map(
              courseItem.resolvedAllocations.map((item) => [item.areaId, item]),
            );
            const allocationByAreaId = new Map(
              courseItem.course.allocations.map((item) => [item.areaId, item]),
            );
            const transcriptDisplay =
              courseItem.parsedCredits !== null ? formatCredits(courseItem.parsedCredits) : '0';

            return (
              <li key={courseItem.course.id} className={styles.courseItem}>
                <div className={styles.courseItemHead}>
                  <span className={styles.courseNumber} aria-hidden="true">
                    {index + 1}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="nav"
                    className={styles.removeButton}
                    aria-label={CREDIT_MATCH_COPY.courses.removeAriaLabel(courseItem.course.title)}
                    onClick={() => onRemoveCourse(courseItem.course.id)}
                  >
                    {CREDIT_MATCH_COPY.courses.removeButton}
                  </Button>
                </div>

                <div className={styles.addCourseFields}>
                  <TextInput
                    id={`cm-course-title-${courseItem.course.id}`}
                    maxLength={CREDIT_INPUT_LENGTHS.text}
                    label={CREDIT_MATCH_COPY.courses.editTitleLabel(index + 1)}
                    value={courseItem.course.title}
                    onChange={(event) =>
                      onUpdateCourseField(courseItem.course.id, 'title', event.currentTarget.value)
                    }
                    error={
                      courseItem.course.title.trim() === ''
                        ? CREDIT_MATCH_COPY.courses.errors.missingTitle
                        : null
                    }
                  />
                  <TextInput
                    id={`cm-course-credits-${courseItem.course.id}`}
                    maxLength={CREDIT_INPUT_LENGTHS.credits}
                    type="text"
                    inputMode="decimal"
                    label={CREDIT_MATCH_COPY.courses.editCreditsLabel(courseItem.course.title)}
                    value={courseItem.course.credits}
                    onChange={(event) =>
                      onUpdateCourseField(courseItem.course.id, 'credits', event.currentTarget.value)
                    }
                    error={
                      courseItem.invalidCredits || courseItem.course.credits.trim() === ''
                        ? CREDIT_MATCH_COPY.courses.errors.invalidCredits
                        : null
                    }
                  />
                  <TextInput
                    id={`cm-course-ref-${courseItem.course.id}`}
                    maxLength={CREDIT_INPUT_LENGTHS.link}
                    label={CREDIT_MATCH_COPY.courses.editModuleRefLabel(courseItem.course.title)}
                    placeholder={CREDIT_MATCH_COPY.courses.moduleRefPlaceholder}
                    value={courseItem.course.moduleRef}
                    onChange={(event) =>
                      onUpdateCourseField(courseItem.course.id, 'moduleRef', event.currentTarget.value)
                    }
                  />
                </div>

                <fieldset className={styles.mappingFieldset}>
                  <legend className={styles.mappingLegend}>
                    {CREDIT_MATCH_COPY.courses.mappingLegend(courseItem.course.title)}
                  </legend>
                  {areas.length === 0 ? (
                    <p className={styles.emptyHint}>{CREDIT_MATCH_COPY.courses.noAreasHint}</p>
                  ) : (
                    <div className={styles.allocationRows}>
                      {areas.map((area, areaIndex) => {
                        const allocation = allocationByAreaId.get(area.id);
                        const resolved = resolvedByAreaId.get(area.id);
                        const isChecked = Boolean(allocation);
                        const areaName = area.name.trim() || CREDIT_MATCH_COPY.areas.unnamed(areaIndex + 1);

                        return (
                          <div key={area.id} className={styles.allocationRow}>
                            <div className={styles.checkboxOption}>
                              <Checkbox
                                id={`cm-map-${courseItem.course.id}-${area.id}`}
                                label={areaName}
                                checked={isChecked}
                                onChange={() => onToggleCourseArea(courseItem.course.id, area.id)}
                              />
                            </div>
                            {isChecked && allocation && resolved ? (
                              <TextInput
                                id={`cm-share-${courseItem.course.id}-${area.id}`}
                                maxLength={CREDIT_INPUT_LENGTHS.credits}
                                type="text"
                                inputMode="decimal"
                                className={styles.shareInput}
                                label={CREDIT_MATCH_COPY.courses.shareLabel(areaName)}
                                placeholder={CREDIT_MATCH_COPY.courses.sharePlaceholder(
                                  formatCredits(resolved.automaticShare),
                                )}
                                value={allocation.credits}
                                error={resolved.invalidInput}
                                onChange={(event) =>
                                  onSetCourseAreaCredits(
                                    courseItem.course.id,
                                    area.id,
                                    event.currentTarget.value,
                                  )
                                }
                              />
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </fieldset>

                <div className={styles.courseFoot}>
                  <p className={styles.courseMappedNote}>
                    {courseItem.resolvedAllocations.length > 0
                      ? CREDIT_MATCH_COPY.courses.mappedSummary(
                          formatCredits(courseItem.mappedCredits),
                          transcriptDisplay,
                        )
                      : CREDIT_MATCH_COPY.courses.unmappedSummary}
                  </p>
                  {courseItem.exceedsCourseCredits ? (
                    <p role="status" className={styles.warningNote}>
                      {CREDIT_MATCH_COPY.courses.exceedsWarning(
                        formatCredits(courseItem.allocatedTotal),
                        transcriptDisplay,
                      )}
                    </p>
                  ) : null}
                  {courseItem.hasInvalidAllocation ? (
                    <p role="status" className={styles.warningNote}>
                      {CREDIT_MATCH_COPY.courses.invalidShareWarning}
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
