import { Button } from '@mantine/core';
import { useId, useState } from 'react';

import SourceNote from '@/components/SourceNote';
import { SECTIONS } from '@/utils/constants';

import { JOURNEY_COPY, STAGES, STAGE_SOURCES } from './data';
import MonthExplorer from './MonthExplorer';
import styles from './styles.module.scss';

export default function Journey() {
  // The example timeline stays closed until the visitor asks for it, and nothing in it plays by itself.
  const [open, setOpen] = useState(false);
  const timelineId = useId();

  return (
    <section id={SECTIONS.journey} data-screen-label="Journey" className={styles.section}>
      <div className={styles.container}>
        <div className={styles.head}>
          <h2 className={styles.title}>{JOURNEY_COPY.title}</h2>
          <p className={styles.lede}>{JOURNEY_COPY.lede}</p>
        </div>

        {/* Every card has the same parts in the same order: colour bar, stage and timing, name, help, keyword. */}
        <ol className={styles.stages}>
          {STAGES.map(({ phase, when, tag, lang, description }) => (
            <li key={phase.n} className={styles.stage}>
              <div aria-hidden="true" className={styles.stageBar} style={{ background: phase.color }} />
              <p className={styles.stageMeta}>
                <span className={styles.stageNumber}>{JOURNEY_COPY.stageNumber(phase.n)}</span>
                <span className={styles.stageWhen}>{when}</span>
              </p>
              <h3 className={styles.stageTitle}>{phase.name}</h3>
              <p className={styles.stageBody}>{description}</p>
              <span lang={lang} className={styles.stageTag} style={{ color: phase.ink, borderColor: phase.color }}>
                {tag}
              </span>
            </li>
          ))}
        </ol>

        <div className={styles.timelinePanel}>
          <p className={styles.timelinePrompt}>{JOURNEY_COPY.timelinePrompt}</p>
          <Button
            type="button"
            variant="navy"
            size="lg"
            aria-expanded={open}
            aria-controls={timelineId}
            onClick={() => setOpen(!open)}
            className={styles.timelineToggle}
            rightSection={<span aria-hidden="true" className={styles.toggleIcon} data-open={open} />}
          >
            {JOURNEY_COPY.timelineToggle}
          </Button>
        </div>
        <div id={timelineId} hidden={!open}>
          {open ? <MonthExplorer /> : null}
        </div>

        <div className={styles.stageNotes}>
          <div>
            <div className={styles.sourcesLabel}>{JOURNEY_COPY.sources}</div>
            {STAGE_SOURCES.map((source) => (
              <SourceNote key={source.url} source={source} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
