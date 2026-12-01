import { Button, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';
import { useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router';

import InlineConfirm from '@/components/InlineConfirm';
import {
  APPLICATION_PLAN_COPY,
  DOCUMENT_STATUS_LABELS,
  DOCUMENT_STATUS_OPTIONS,
  ROUTE_LABELS,
} from '../data';
import { ensureElementUnobscured, focusFieldById } from '@/utils/focus';
import {
  PLAN_INPUT_LENGTHS,
  getProgrammeUrl,
  nextUpcomingDate,
  sortDateEntries,
  type DocumentStatus,
  type PlanDateEntry,
  type PlanDocumentItem,
  type PlannedProgramme,
} from '@/utils/applicationPlan';
import { createItemId } from '@/utils/createItemId';

import RouteSelector from '../RouteSelector';
import { DATE_VALIDATE, DOCUMENT_VALIDATE, PROGRAMME_VALIDATE, type DateDraftValues, type DocumentDraftValues, type ProgrammeDraftValues } from '../types';
import styles from './styles.module.scss';

interface ProgrammeCardProps {
  programme: PlannedProgramme;
  programmes: PlannedProgramme[];
  order: number;
  referenceDate: string | null;
  removalBasis?: PlannedProgramme;
  onToggleRemoval: (programme: PlannedProgramme, open: boolean) => void;
  onUpdateDetails: (id: string, details: ProgrammeDraftValues, basis: PlannedProgramme[]) => void;
  onRemoveProgramme: (basis: PlannedProgramme) => void;
  onAddDate: (programmeId: string, entry: PlanDateEntry) => void;
  onRemoveDate: (programmeId: string, dateId: string) => void;
  onAddDocument: (programmeId: string, item: PlanDocumentItem) => void;
  onSetDocumentStatus: (programmeId: string, docId: string, status: DocumentStatus) => void;
  onRemoveDocument: (programmeId: string, docId: string) => void;
}

export default function ProgrammeCard({
  programme,
  programmes,
  order,
  referenceDate,
  removalBasis,
  onToggleRemoval,
  onUpdateDetails,
  onRemoveProgramme,
  onAddDate,
  onRemoveDate,
  onAddDocument,
  onSetDocumentStatus,
  onRemoveDocument,
}: ProgrammeCardProps) {
  const baseId = useId();
  const [editBasis, setEditBasis] = useState<PlannedProgramme[] | null>(null);
  const editing = editBasis !== null;
  const removeButtonRef = useRef<HTMLButtonElement>(null);
  const cancelRemoveRef = useRef<HTMLButtonElement>(null);
  const restoreRemoveFocus = useRef(false);
  const removeCommittedId = useRef<string | null>(null);
  const confirmingRemove = removalBasis !== undefined;

  // Focus moves to Cancel when the removal prompt opens so a second Enter cannot delete
  // accidentally, and returns to this card's Remove button when closed without removing.
  useEffect(() => {
    if (confirmingRemove) {
      const button = cancelRemoveRef.current;
      if (button) {
        button.focus({ preventScroll: true });
        ensureElementUnobscured(button);
      }
    } else if (restoreRemoveFocus.current) {
      restoreRemoveFocus.current = false;
      const button = removeButtonRef.current;
      if (button) {
        button.focus({ preventScroll: true });
        ensureElementUnobscured(button);
      }
    }
  }, [confirmingRemove]);

  const editForm = useForm<ProgrammeDraftValues>({
    mode: 'controlled',
    initialValues: {
      name: programme.name,
      university: programme.university,
      url: programme.url,
      route: programme.route,
    },
    validate: PROGRAMME_VALIDATE,
  });

  const dateForm = useForm<DateDraftValues>({
    mode: 'controlled',
    initialValues: { date: '', label: '' },
    validate: DATE_VALIDATE,
  });

  const documentForm = useForm<DocumentDraftValues>({
    mode: 'controlled',
    initialValues: { label: '', status: 'missing' },
    validate: DOCUMENT_VALIDATE,
  });

  const orderedDates = sortDateEntries(programme.dates);
  const upcoming = nextUpcomingDate(programme, referenceDate);
  const readyCount = programme.documents.filter((doc) => doc.status === 'ready').length;
  const missingCount = programme.documents.length - readyCount;
  const programmeUrl = getProgrammeUrl(programme.url);

  const openEditNameId = `${baseId}-edit-name`;
  const openEditUnivId = `${baseId}-edit-university`;
  const openEditUrlId = `${baseId}-edit-url`;
  const dateInputId = `${baseId}-date-value`;
  const dateLabelId = `${baseId}-date-label`;
  const docLabelId = `${baseId}-doc-label`;
  const headingId = `${baseId}-programme-heading`;
  const editButtonId = `${baseId}-edit-button`;
  const removeButtonId = `${baseId}-remove-button`;
  const removePromptId = `${baseId}-remove-prompt`;
  const cancelRemoveButtonId = `${baseId}-remove-cancel`;

  const startEditing = () => {
    editForm.setValues({
      name: programme.name,
      university: programme.university,
      url: programme.url,
      route: programme.route,
    });
    editForm.clearErrors();
    setEditBasis(programmes);
    focusFieldById(openEditNameId);
  };

  const closeEditor = () => {
    setEditBasis(null);
    focusFieldById(editButtonId);
  };

  const openRemoveConfirm = () => {
    removeCommittedId.current = null;
    onToggleRemoval(programme, true);
  };

  const closeRemoveConfirm = () => {
    restoreRemoveFocus.current = true;
    onToggleRemoval(programme, false);
  };

  const confirmRemoveProgramme = () => {
    if (!removalBasis || removeCommittedId.current === programme.id) return;
    removeCommittedId.current = programme.id;
    restoreRemoveFocus.current = false;
    onRemoveProgramme(removalBasis);
  };

  return (
    <li>
      <article aria-labelledby={headingId} className={styles.programmeCard} data-testid="programme-card">
        <div className={styles.cardHeader}>
          <div className={styles.cardTitleGroup}>
            <div className={styles.cardTitleRow}>
              <span className={styles.orderBadge} aria-hidden="true">
                {order}
              </span>
              <h3 id={headingId} className={styles.programmeName} data-testid="programme-card-name">
                {programme.name}
              </h3>
            </div>
            <p className={styles.universityName}>{programme.university}</p>
          </div>

          {upcoming ? (
            <span className={styles.nextDatePill} data-tone="upcoming" data-testid="programme-next-date">
              {APPLICATION_PLAN_COPY.plan.nextDateBadge(upcoming.date, upcoming.label)}
            </span>
          ) : orderedDates.length > 0 ? (
            <span className={styles.nextDatePill} data-tone="past" data-testid="programme-next-date">
              {APPLICATION_PLAN_COPY.plan.pastDatesBadge}
            </span>
          ) : (
            <span className={styles.nextDatePill} data-tone="empty" data-testid="programme-next-date">
              {APPLICATION_PLAN_COPY.plan.noDatesBadge}
            </span>
          )}
        </div>

        <div className={styles.cardMeta}>
          <p className={styles.metaRow}>
            <span className={styles.metaLabel}>{APPLICATION_PLAN_COPY.plan.routePrefix}</span>
            <span className={styles.metaValue}>{ROUTE_LABELS[programme.route]}</span>
            <Link to={APPLICATION_PLAN_COPY.guidance.applyingLinkHref} className={styles.inlineGuideLink}>
              {APPLICATION_PLAN_COPY.guidance.applyingLinkLabel}
            </Link>
          </p>

          {programmeUrl ? (
            <p className={styles.metaRow}>
              <a href={programmeUrl} target="_blank" rel="noopener" className={styles.externalLink}>
                {APPLICATION_PLAN_COPY.plan.openProgrammePage}
              </a>
              <span className={styles.printUrl}>{programme.url.trim()}</span>
            </p>
          ) : null}
        </div>

        {editing ? (
          <form
            className={styles.editBox}
            noValidate
            onSubmit={(event) =>
              editForm.onSubmit(
                (values) => {
                  onUpdateDetails(programme.id, {
                    name: values.name.trim(),
                    university: values.university.trim(),
                    url: values.url.trim(),
                    route: values.route,
                  }, editBasis);
                  closeEditor();
                },
                (errors) => {
                  if (errors.name) focusFieldById(openEditNameId);
                  else if (errors.university) focusFieldById(openEditUnivId);
                  else if (errors.url) focusFieldById(openEditUrlId);
                },
              )(event)
            }
          >
            <h4 className={styles.subSectionTitle}>{APPLICATION_PLAN_COPY.form.editHeading}</h4>
            <TextInput
              id={openEditNameId}
              maxLength={PLAN_INPUT_LENGTHS.name}
              label={APPLICATION_PLAN_COPY.form.nameLabel}
              placeholder={APPLICATION_PLAN_COPY.form.namePlaceholder}
              {...editForm.getInputProps('name')}
            />
            <TextInput
              id={openEditUnivId}
              maxLength={PLAN_INPUT_LENGTHS.university}
              label={APPLICATION_PLAN_COPY.form.universityLabel}
              placeholder={APPLICATION_PLAN_COPY.form.universityPlaceholder}
              {...editForm.getInputProps('university')}
            />
            <TextInput
              id={openEditUrlId}
              maxLength={PLAN_INPUT_LENGTHS.url}
              inputMode="url"
              label={APPLICATION_PLAN_COPY.form.urlLabel}
              placeholder={APPLICATION_PLAN_COPY.form.urlPlaceholder}
              {...editForm.getInputProps('url')}
            />
            <RouteSelector
              namePrefix={`${baseId}-edit`}
              value={editForm.values.route}
              onChange={(route) => editForm.setFieldValue('route', route)}
            />
            <div className={styles.editActions}>
              <Button type="submit" variant="navy" size="md">
                {APPLICATION_PLAN_COPY.form.saveEditLabel}
              </Button>
              <Button type="button" variant="outline" size="md" onClick={closeEditor}>
                {APPLICATION_PLAN_COPY.form.cancelEditLabel}
              </Button>
            </div>
          </form>
        ) : null}

        <div className={styles.subSection}>
          <div className={styles.subSectionHead}>
            <h4 className={styles.subSectionTitle}>{APPLICATION_PLAN_COPY.dates.heading}</h4>
          </div>

          {orderedDates.length > 0 ? (
            <ul className={styles.entryList}>
              {orderedDates.map((entry) => (
                <li key={entry.id} className={styles.entryRow}>
                  <div className={styles.dateInfo}>
                    <span className={styles.dateCode}>{entry.date}</span>
                    <span className={styles.dateText}>{entry.label}</span>
                  </div>
                  <div className={styles.entryControls}>
                    <Button
                      type="button"
                      variant="outline"
                      size="nav"
                      className={styles.compactButton}
                      aria-label={APPLICATION_PLAN_COPY.dates.removeAria(entry.date, entry.label, programme.name)}
                      onClick={() => {
                        onRemoveDate(programme.id, entry.id);
                        focusFieldById(dateInputId);
                      }}
                    >
                      {APPLICATION_PLAN_COPY.dates.removeButton}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.subEmpty}>{APPLICATION_PLAN_COPY.dates.empty}</p>
          )}

          <form
            className={styles.inlineForm}
            noValidate
            onSubmit={(event) =>
              dateForm.onSubmit(
                (values) => {
                  onAddDate(programme.id, {
                    id: createItemId('date'),
                    date: values.date.trim(),
                    label: values.label.trim(),
                  });
                  dateForm.reset();
                  focusFieldById(dateInputId);
                },
                (errors) => {
                  if (errors.date) focusFieldById(dateInputId);
                  else if (errors.label) focusFieldById(dateLabelId);
                },
              )(event)
            }
          >
            <TextInput
              id={dateInputId}
              label={APPLICATION_PLAN_COPY.dates.dateLabel}
              placeholder={APPLICATION_PLAN_COPY.dates.datePlaceholder}
              {...dateForm.getInputProps('date')}
            />
            <TextInput
              id={dateLabelId}
              maxLength={PLAN_INPUT_LENGTHS.dateLabel}
              label={APPLICATION_PLAN_COPY.dates.labelFieldLabel}
              placeholder={APPLICATION_PLAN_COPY.dates.labelPlaceholder}
              {...dateForm.getInputProps('label')}
            />
            <div className={styles.inlineFormFull}>
              <Button type="submit" variant="navy" size="md">
                {APPLICATION_PLAN_COPY.dates.addButton}
              </Button>
            </div>
          </form>
        </div>

        <div className={styles.subSection}>
          <div className={styles.subSectionHead}>
            <h4 className={styles.subSectionTitle}>{APPLICATION_PLAN_COPY.documents.heading}</h4>
            {programme.documents.length > 0 ? (
              <span className={styles.docSummary}>
                {APPLICATION_PLAN_COPY.documents.summary(readyCount, missingCount)}
              </span>
            ) : null}
          </div>

          {programme.documents.length > 0 ? (
            <ul className={styles.entryList}>
              {programme.documents.map((item) => (
                <li key={item.id} className={styles.entryRow}>
                  <div className={styles.docInfo}>
                    <span className={styles.docLabel}>{item.label}</span>
                    <span className={styles.docStatusBadge} data-status={item.status}>
                      {DOCUMENT_STATUS_LABELS[item.status]}
                    </span>
                  </div>
                  <div className={styles.entryControls}>
                    <div
                      role="group"
                      aria-label={APPLICATION_PLAN_COPY.documents.statusGroupAria(item.label, programme.name)}
                      className={styles.statusToggleGroup}
                    >
                      {DOCUMENT_STATUS_OPTIONS.map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          aria-pressed={item.status === option.value}
                          className={styles.statusToggle}
                          onClick={() => onSetDocumentStatus(programme.id, item.id, option.value)}
                        >
                          {option.label}
                        </button>
                      ))}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="nav"
                      className={styles.compactButton}
                      aria-label={APPLICATION_PLAN_COPY.documents.removeAria(item.label, programme.name)}
                      onClick={() => {
                        onRemoveDocument(programme.id, item.id);
                        focusFieldById(docLabelId);
                      }}
                    >
                      {APPLICATION_PLAN_COPY.documents.removeButton}
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.subEmpty}>{APPLICATION_PLAN_COPY.documents.empty}</p>
          )}

          <form
            className={styles.inlineForm}
            noValidate
            onSubmit={(event) =>
              documentForm.onSubmit(
                (values) => {
                  onAddDocument(programme.id, {
                    id: createItemId('doc'),
                    label: values.label.trim(),
                    status: values.status,
                  });
                  documentForm.reset();
                  focusFieldById(docLabelId);
                },
                () => focusFieldById(docLabelId),
              )(event)
            }
          >
            <div className={styles.inlineFormFull}>
              <TextInput
                id={docLabelId}
                maxLength={PLAN_INPUT_LENGTHS.document}
                label={APPLICATION_PLAN_COPY.documents.itemLabel}
                placeholder={APPLICATION_PLAN_COPY.documents.itemPlaceholder}
                {...documentForm.getInputProps('label')}
              />
            </div>
            <fieldset className={`${styles.fieldset} ${styles.inlineFormFull}`}>
              <legend className={styles.legend}>{APPLICATION_PLAN_COPY.documents.initialStatusLegend}</legend>
              <div className={styles.docStatusRadios}>
                {DOCUMENT_STATUS_OPTIONS.map((option) => {
                  const statusInputId = `${baseId}-doc-init-${option.value}`;
                  const selected = documentForm.values.status === option.value;
                  return (
                    <label
                      key={option.value}
                      htmlFor={statusInputId}
                      className={styles.docRadioLabel}
                      data-selected={selected || undefined}
                    >
                      <input
                        id={statusInputId}
                        type="radio"
                        name={`${baseId}-doc-init-status`}
                        value={option.value}
                        checked={selected}
                        onChange={() => documentForm.setFieldValue('status', option.value)}
                        className={styles.radioInput}
                      />
                      <span>{option.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
            <div className={styles.inlineFormFull}>
              <Button type="submit" variant="navy" size="md">
                {APPLICATION_PLAN_COPY.documents.addButton}
              </Button>
            </div>
          </form>
        </div>

        <div className={styles.cardActions}>
          {!editing ? (
            <Button
              id={editButtonId}
              type="button"
              variant="outline"
              size="nav"
              className={styles.compactButton}
              aria-label={APPLICATION_PLAN_COPY.plan.editProgrammeAria(programme.name, programme.university)}
              onClick={startEditing}
            >
              {APPLICATION_PLAN_COPY.plan.editProgramme}
            </Button>
          ) : null}
          {confirmingRemove ? (
            <InlineConfirm
              id={removePromptId}
              size="nav"
              cancelId={cancelRemoveButtonId}
              cancelRef={cancelRemoveRef}
              prompt={APPLICATION_PLAN_COPY.plan.removeConfirmPrompt(
                programme.name,
                programme.university,
                programme.dates.length,
                programme.documents.length,
              )}
              confirmLabel={APPLICATION_PLAN_COPY.plan.removeConfirmYes}
              cancelLabel={APPLICATION_PLAN_COPY.plan.removeConfirmCancel}
              onConfirm={confirmRemoveProgramme}
              onCancel={closeRemoveConfirm}
            />
          ) : (
            <Button
              id={removeButtonId}
              ref={removeButtonRef}
              type="button"
              variant="ring"
              size="nav"
              className={styles.compactButton}
              aria-label={APPLICATION_PLAN_COPY.plan.removeProgrammeAria(programme.name, programme.university)}
              onClick={openRemoveConfirm}
            >
              {APPLICATION_PLAN_COPY.plan.removeProgramme}
            </Button>
          )}
        </div>
      </article>
    </li>
  );
}
