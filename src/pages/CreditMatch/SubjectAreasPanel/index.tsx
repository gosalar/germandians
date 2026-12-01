import { Button, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';

import {
  CREDIT_INPUT_LENGTHS,
  parseCreditNumber,
  type AreaSummary,
  type SubjectAreaEntry,
} from '@/utils/creditMatch';
import { focusFieldById } from '@/utils/focus';

import { CREDIT_MATCH_COPY } from '../data';
import styles from './styles.module.scss';

interface AreaDraftValues {
  name: string;
  credits: string;
}

const AREA_VALIDATE = {
  name: (value: string) => (value.trim() ? null : CREDIT_MATCH_COPY.areas.errors.missingName),
  credits: (value: string) => {
    const parsed = parseCreditNumber(value);
    return parsed !== null && parsed > 0 ? null : CREDIT_MATCH_COPY.areas.errors.invalidCredits;
  },
};

interface SubjectAreasPanelProps {
  areas: readonly AreaSummary[];
  onAddArea: (name: string, requiredCredits: string) => void;
  onUpdateArea: (areaId: string, patch: Partial<Pick<SubjectAreaEntry, 'name' | 'requiredCredits'>>) => void;
  onRemoveArea: (areaId: string) => void;
}

export default function SubjectAreasPanel({
  areas,
  onAddArea,
  onUpdateArea,
  onRemoveArea,
}: SubjectAreasPanelProps) {
  const areaForm = useForm<AreaDraftValues>({
    mode: 'controlled',
    initialValues: { name: '', credits: '' },
    validate: AREA_VALIDATE,
  });

  return (
    <section aria-labelledby="credit-match-areas-heading" className={styles.panel}>
      <div className={styles.panelHead}>
        <h2 id="credit-match-areas-heading" className={styles.panelTitle}>
          {CREDIT_MATCH_COPY.areas.heading}
        </h2>
        <p className={styles.panelDescription}>{CREDIT_MATCH_COPY.areas.description}</p>
      </div>

      <form
        noValidate
        aria-labelledby="add-area-form-heading"
        className={styles.addForm}
        onSubmit={(event) =>
          areaForm.onSubmit(
            (values) => {
              onAddArea(values.name, values.credits);
              areaForm.reset();
              focusFieldById('cm-new-area-name');
            },
            (errors) => {
              focusFieldById(errors.name ? 'cm-new-area-name' : 'cm-new-area-credits');
            },
          )(event)
        }
      >
        <h3 id="add-area-form-heading" className={styles.formHeading}>
          {CREDIT_MATCH_COPY.areas.addLegend}
        </h3>
        <div className={styles.addAreaGrid}>
          <TextInput
            id="cm-new-area-name"
            maxLength={CREDIT_INPUT_LENGTHS.text}
            label={CREDIT_MATCH_COPY.areas.nameLabel}
            placeholder={CREDIT_MATCH_COPY.areas.namePlaceholder}
            {...areaForm.getInputProps('name')}
          />
          <TextInput
            id="cm-new-area-credits"
            maxLength={CREDIT_INPUT_LENGTHS.credits}
            type="text"
            inputMode="decimal"
            label={CREDIT_MATCH_COPY.areas.requiredCreditsLabel}
            placeholder={CREDIT_MATCH_COPY.areas.requiredCreditsPlaceholder}
            {...areaForm.getInputProps('credits')}
          />
          <div className={styles.addButtonWrap}>
            <Button type="submit" variant="navy" size="md">
              {CREDIT_MATCH_COPY.areas.addButton}
            </Button>
          </div>
        </div>
      </form>

      {areas.length === 0 ? (
        <p className={styles.emptyHint}>{CREDIT_MATCH_COPY.areas.empty}</p>
      ) : (
        <ul aria-label={CREDIT_MATCH_COPY.areas.listLabel} className={styles.entryList}>
          {areas.map((areaItem, index) => (
            <li key={areaItem.area.id} className={styles.areaItem}>
              <TextInput
                id={`cm-area-name-${areaItem.area.id}`}
                maxLength={CREDIT_INPUT_LENGTHS.text}
                label={CREDIT_MATCH_COPY.areas.editNameLabel(index + 1)}
                value={areaItem.area.name}
                onChange={(event) => {
                  const { value } = event.currentTarget;
                  onUpdateArea(areaItem.area.id, { name: value });
                }}
                error={
                  areaItem.area.name.trim() === '' ? CREDIT_MATCH_COPY.areas.errors.missingName : null
                }
              />
              <TextInput
                id={`cm-area-credits-${areaItem.area.id}`}
                maxLength={CREDIT_INPUT_LENGTHS.credits}
                type="text"
                inputMode="decimal"
                label={CREDIT_MATCH_COPY.areas.editCreditsLabel(areaItem.area.name)}
                value={areaItem.area.requiredCredits}
                onChange={(event) => {
                  const { value } = event.currentTarget;
                  onUpdateArea(areaItem.area.id, { requiredCredits: value });
                }}
                error={
                  areaItem.invalidRequiredCredits || areaItem.area.requiredCredits.trim() === ''
                    ? CREDIT_MATCH_COPY.areas.errors.invalidCredits
                    : null
                }
              />
              <div className={styles.removeWrap}>
                <Button
                  type="button"
                  variant="outline"
                  size="nav"
                  className={styles.removeButton}
                  aria-label={CREDIT_MATCH_COPY.areas.removeAriaLabel(areaItem.area.name)}
                  onClick={() => onRemoveArea(areaItem.area.id)}
                >
                  {CREDIT_MATCH_COPY.areas.removeButton}
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
