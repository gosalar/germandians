import { Button } from '@mantine/core';
import { useId, useState } from 'react';

import SourceNote from '@/components/SourceNote';
import { SECTIONS } from '@/utils/constants';

import { JOURNEY_COPY, STAGES, STAGE_SOURCES } from './data';
import MonthExplorer from './MonthExplorer';
import styles from './styles.module.scss';

export default function Journey() {
  const [open, setOpen] = useState(false);
  const timelineId = useId();

  return (
    <section id={SECTIONS.journey} data-screen-label="Journey" className={styles.section}>
      <div className={styles.container}>
        <div className={styles.head}>
          <h2 className={styles.title}>From first call to arrival in Germany</h2>
          <p className={styles.lede}>{JOURNEY_COPY.lede}</p>
        </div>

        <ol className={styles.stages}>
          {STAGES.map(({ phase, when, tag, lang, description }) => (
            <li key={phase.n} className={styles.stage}>
              <div aria-hidden="true" className={styles.stageBar} style={{ background: phase.color }} />
              <div className={styles.stageMeta}>
                <span className={styles.stageWhen}>{when}</span>
                {tag ? (
                  <span lang={lang} className={styles.stageTag} style={{ color: phase.ink }}>
                    {tag}
                  </span>
                ) : null}
              </div>
              <h3 className={styles.stageTitle}>{phase.name}</h3>
              <p className={styles.stageBody}>{description}</p>
            </li>
          ))}
        </ol>

        <div className={styles.stageNotes}>
          <div>
            <div className={styles.sourcesLabel}>{JOURNEY_COPY.sources}</div>
            {STAGE_SOURCES.map((source) => (
              <SourceNote key={source.url} source={source} />
            ))}
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="lg"
          aria-expanded={open}
          aria-controls={timelineId}
          onClick={() => setOpen(!open)}
          className={styles.timelineToggle}
        >
          See an example month-by-month timeline
        </Button>
        <div id={timelineId} hidden={!open}>
          {open ? <MonthExplorer /> : null}
        </div>
      </div>
    </section>
  );
}
