import { Button, TextInput } from '@mantine/core';
import { useForm } from '@mantine/form';

import { PLAN_INPUT_LENGTHS } from '@/utils/applicationPlan';
import { focusFieldById } from '@/utils/focus';

import RouteSelector from '../RouteSelector';
import { APPLICATION_PLAN_COPY } from '../data';
import { INITIAL_PROGRAMME_VALUES, PROGRAMME_VALIDATE, type ProgrammeDraftValues } from '../types';
import styles from './styles.module.scss';

interface AddProgrammeFormProps {
  onAdd: (values: ProgrammeDraftValues) => void;
}

export default function AddProgrammeForm({ onAdd }: AddProgrammeFormProps) {
  const addForm = useForm<ProgrammeDraftValues>({
    mode: 'controlled',
    initialValues: INITIAL_PROGRAMME_VALUES,
    validate: PROGRAMME_VALIDATE,
  });

  return (
    <div className={styles.formPaper}>
      <div className={styles.paperHead}>
        <p className={styles.germanBanner}>
          <span lang="de" className={styles.germanWord}>
            {APPLICATION_PLAN_COPY.germanTerm}
          </span>
          <span className={styles.germanMeaning}>{APPLICATION_PLAN_COPY.germanMeaning}</span>
        </p>
        <h2 className={styles.sectionHeading}>{APPLICATION_PLAN_COPY.form.heading}</h2>
        <p className={styles.paperSub}>{APPLICATION_PLAN_COPY.form.subtitle}</p>
      </div>

      <form
        className={styles.programmeForm}
        noValidate
        onSubmit={(event) =>
          addForm.onSubmit(
            (values) => {
              onAdd(values);
              addForm.reset();
              focusFieldById('plan-programme-name');
            },
            (errors) => {
              if (errors.name) focusFieldById('plan-programme-name');
              else if (errors.university) focusFieldById('plan-university');
              else if (errors.url) focusFieldById('plan-programme-url');
            },
          )(event)
        }
      >
        <TextInput
          id="plan-programme-name"
          maxLength={PLAN_INPUT_LENGTHS.name}
          label={APPLICATION_PLAN_COPY.form.nameLabel}
          placeholder={APPLICATION_PLAN_COPY.form.namePlaceholder}
          {...addForm.getInputProps('name')}
        />
        <TextInput
          id="plan-university"
          maxLength={PLAN_INPUT_LENGTHS.university}
          label={APPLICATION_PLAN_COPY.form.universityLabel}
          placeholder={APPLICATION_PLAN_COPY.form.universityPlaceholder}
          {...addForm.getInputProps('university')}
        />
        <TextInput
          id="plan-programme-url"
          maxLength={PLAN_INPUT_LENGTHS.url}
          inputMode="url"
          label={APPLICATION_PLAN_COPY.form.urlLabel}
          placeholder={APPLICATION_PLAN_COPY.form.urlPlaceholder}
          {...addForm.getInputProps('url')}
        />

        <RouteSelector
          namePrefix="plan-new"
          value={addForm.values.route}
          onChange={(route) => addForm.setFieldValue('route', route)}
        />

        <Button type="submit" variant="navy" size="submit">
          {APPLICATION_PLAN_COPY.form.submitLabel}
        </Button>
      </form>
    </div>
  );
}
