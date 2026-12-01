import { TextInput } from '@mantine/core';

import { CREDIT_INPUT_LENGTHS, type ProgrammeContext } from '@/utils/creditMatch';

import { CREDIT_MATCH_COPY } from '../data';
import styles from './styles.module.scss';

interface ProgrammeContextPanelProps {
  context: ProgrammeContext;
  onChange: (field: keyof ProgrammeContext, value: string) => void;
}

export default function ProgrammeContextPanel({ context, onChange }: ProgrammeContextPanelProps) {
  return (
    <section aria-labelledby="credit-match-context-heading" className={styles.panel}>
      <div className={styles.panelHead}>
        <h2 id="credit-match-context-heading" className={styles.panelTitle}>
          {CREDIT_MATCH_COPY.context.heading}
        </h2>
        <p className={styles.panelDescription}>{CREDIT_MATCH_COPY.context.description}</p>
      </div>

      <div className={styles.contextGrid}>
        <TextInput
          id="cm-university"
          maxLength={CREDIT_INPUT_LENGTHS.text}
          label={CREDIT_MATCH_COPY.context.universityLabel}
          placeholder={CREDIT_MATCH_COPY.context.universityPlaceholder}
          value={context.university}
          onChange={(event) => onChange('university', event.currentTarget.value)}
        />
        <TextInput
          id="cm-programme"
          maxLength={CREDIT_INPUT_LENGTHS.text}
          label={CREDIT_MATCH_COPY.context.programmeLabel}
          placeholder={CREDIT_MATCH_COPY.context.programmePlaceholder}
          value={context.programme}
          onChange={(event) => onChange('programme', event.currentTarget.value)}
        />
        <TextInput
          id="cm-programme-url"
          maxLength={CREDIT_INPUT_LENGTHS.link}
          type="url"
          label={CREDIT_MATCH_COPY.context.programmeUrlLabel}
          placeholder={CREDIT_MATCH_COPY.context.programmeUrlPlaceholder}
          value={context.programmeUrl}
          onChange={(event) => onChange('programmeUrl', event.currentTarget.value)}
        />
      </div>
    </section>
  );
}
