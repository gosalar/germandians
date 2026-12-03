import { Button } from '@mantine/core';
import { useReducedMotion } from '@mantine/hooks';
import { type FormEvent, useEffect, useId, useRef, useState } from 'react';
import { Link } from 'react-router';

import ContentContainer from '@/components/ContentContainer';
import PageHeader from '@/components/PageHeader';
import SourceNote from '@/components/SourceNote';
import { usePageChromeActions } from '@/contexts/PageChrome/usePageChrome';
import { SOURCES } from '@/utils/applicationFacts';
import { ROUTES } from '@/utils/constants';
import type { HistoryAttempt } from '@/utils/dmat/history';
import type { Session } from '@/utils/dmat/session';
import { CORE_SUBTESTS, MODES, SECTION_IDS, type Mode, type SectionId, type StartChoice } from '@/utils/dmat/types';

import { MOCK_COUNT, MOCK_NUMBERS, PRACTICE_PASSAGES } from '../bank';
import { MODE_LABELS, PAGE_COPY, SECTION_LABELS } from '../data';
import PracticeHistory from '../History';
import Confirmation from './Confirmation';
import { FORMAT_ROWS, FORMAT_SOURCES, MODE_DESCRIPTIONS, START_COPY, TIMED_MINUTES } from './data';
import styles from './styles.module.scss';

export interface StartProps {
  waiting: Session | null;
  storageFailed: boolean;
  history?: readonly HistoryAttempt[];
  historySaveFailed?: boolean;
  /** The slip opens with this chosen (from a "Practise these" link). */
  preset?: { mode: Mode; choice: StartChoice };
  onPrepare?(mode: Mode, choice: StartChoice): void;
  onStart(mode: Mode, choice: StartChoice): void;
  onResume(): void;
  onDiscard(): void;
  onClearHistory?(): boolean;
}

function ResumeBanner({ session, onResume, onDiscard }: { session: Session; onResume(): void; onDiscard(): void }) {
  const title = useId();
  const copy = START_COPY.backup;
  const mock = session.mode === 'practice' ? undefined : session.mock ?? 1;
  let message: string;
  if (session.finishedAt !== null) message = copy.record(mock);
  else if (session.mode === 'practice') message = copy.practice;
  else if (session.mode === 'full' && session.breakStartedAt !== null) message = copy.break(mock ?? 1);
  else if (session.mode === 'full') message = copy.full(mock ?? 1);
  else message = copy.section(mock ?? 1);

  return (
    <section className={styles.banner} aria-labelledby={title}>
      <div>
        <h2 id={title}>{copy.title}</h2>
        <p>{message}</p>
      </div>
      <div className={styles.actions}>
        <Button variant="navy" size="md" onClick={onResume}>{copy.resume}</Button>
        <Confirmation trigger={copy.discard} copy={copy.confirm} onConfirm={onDiscard} />
      </div>
    </section>
  );
}

const PICKER_MODES = ['sampler', ...MODES] as const;
type PickerMode = (typeof PICKER_MODES)[number];
const choiceName = (mode: PickerMode) => mode === 'sampler' ? START_COPY.sampler.name : MODE_LABELS[mode].name;
const choiceDescription = (mode: PickerMode) => mode === 'sampler' ? START_COPY.sampler.description : MODE_DESCRIPTIONS[mode];

function Slip({ preset, storageFailed, onPrepare, onStart }: Pick<StartProps, 'preset' | 'storageFailed' | 'onPrepare' | 'onStart'>) {
  const [mode, setMode] = useState<PickerMode>(preset?.mode ?? 'sampler');
  const [mock, setMock] = useState<number>(preset?.choice.mock ?? MOCK_NUMBERS[0] ?? 1);
  const [section, setSection] = useState<SectionId>(preset?.choice.section ?? SECTION_IDS[0]);
  const [passage, setPassage] = useState(preset?.choice.passage ?? PRACTICE_PASSAGES[0]?.id);
  const [stamped, setStamped] = useState(false);
  const timer = useRef<number | null>(null);
  const reducedMotion = useReducedMotion();
  const { heroCtaRef } = usePageChromeActions();
  const prefix = useId();
  const chooseMock = mode === 'full' || mode === 'section';
  const choosePassage = mode === 'practice' && section === 'academic';

  useEffect(() => () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
  }, []);

  const start = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (stamped || (choosePassage && !passage)) return;
    const runMode: Mode = mode === 'sampler' ? 'practice' : mode;
    const choice: StartChoice = mode === 'sampler' ? { sampler: true } : mode === 'full' ? { mock } : mode === 'section' ? { mock, section } : { section };
    if (choosePassage) choice.passage = passage;
    if (mode === 'practice' && section === preset?.choice.section && preset.choice.tag) {
      choice.tag = preset.choice.tag;
    }
    onPrepare?.(runMode, choice);

    if (reducedMotion) {
      onStart(runMode, choice);
      return;
    }
    setStamped(true);
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setStamped(false);
      onStart(runMode, choice);
    }, 450);
  };

  return (
    <div className={styles.paperWrap}>
      <form className={styles.slip} onSubmit={start}>
        <header className={styles.paperHeader}>
          <h2 lang="de">{START_COPY.paper.de}</h2>
          <p>{START_COPY.paper.en}</p>
        </header>
        <fieldset disabled={stamped}>
          <legend>{START_COPY.mode}</legend>
          {PICKER_MODES.map((value) => (
            <label key={value} className={styles.choice} data-selected={mode === value}>
              <input
                type="radio" name={`${prefix}-mode`} value={value} checked={mode === value}
                onChange={() => setMode(value)}
                aria-label={choiceName(value)} aria-describedby={`${prefix}-${value}`}
              />
              <span>
                <strong>{choiceName(value)}</strong>
                <span id={`${prefix}-${value}`} className={styles.description}>{choiceDescription(value)}</span>
              </span>
            </label>
          ))}
        </fieldset>
        {chooseMock && (
          <fieldset disabled={stamped}>
            <legend>{START_COPY.mocks}</legend>
            <div className={styles.options}>
              {MOCK_NUMBERS.map((value) => (
                <label key={value} className={styles.option} data-selected={mock === value}>
                  <input type="radio" name={`${prefix}-mock`} value={value} checked={mock === value} onChange={() => setMock(value)} />
                  {START_COPY.mockLabel(value)}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {mode === 'sampler' && (
          <div className={styles.sampler}>
            <p><strong>{START_COPY.sampler.questions}</strong></p>
            <ol>{CORE_SUBTESTS.map((id) => <li key={id}>{SECTION_LABELS[id].name}</li>)}</ol>
          </div>
        )}
        {(mode === 'section' || mode === 'practice') && (
          <fieldset disabled={stamped}>
            <legend>{START_COPY.sections}</legend>
            <div className={styles.options}>
              {SECTION_IDS.map((id) => (
                <label key={id} className={styles.option} data-selected={section === id}>
                  <input type="radio" name={`${prefix}-section`} value={id} checked={section === id} onChange={() => setSection(id)} />
                  {SECTION_LABELS[id].name}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {choosePassage && (
          <fieldset disabled={stamped}>
            <legend>{START_COPY.subjects}</legend>
            <div className={styles.options}>
              {PRACTICE_PASSAGES.map(({ id, area }) => (
                <label key={id} className={styles.option} data-selected={passage === id}>
                  <input type="radio" name={`${prefix}-passage`} value={id} checked={passage === id} onChange={() => setPassage(id)} />
                  {area}
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {chooseMock && (
          <fieldset disabled={stamped}>
            <legend>{START_COPY.reminders}</legend>
            {[
              ...START_COPY.checklist,
              START_COPY.setAside(TIMED_MINUTES[mode === 'full' ? 'full' : section === 'academic' ? 'academic' : 'core']),
            ].map((item) => (
              <label key={item} className={styles.reminder}>
                <input type="checkbox" />
                {item}
              </label>
            ))}
          </fieldset>
        )}
        <div className={styles.slipFooter}>
          <Button ref={heroCtaRef} type="submit" variant="yellow" size="lg" disabled={stamped || (choosePassage && !passage)}>
            {mode === 'sampler' ? START_COPY.sampler.start : MODE_LABELS[mode].start}
          </Button>
          {stamped && (
            <span className={styles.stamp}>
              <strong lang="de">{START_COPY.stamp.de}</strong>
              <span>{START_COPY.stamp.en}</span>
            </span>
          )}
        </div>
        {storageFailed && <p role="status">{START_COPY.storageFailed}</p>}
        <noscript><p>{START_COPY.javascript}</p></noscript>
      </form>
    </div>
  );
}

function TestNotes() {
  return (
    <div className={styles.notes}>
      <section>
        <h2>{START_COPY.format}</h2>
        <dl className={styles.facts}>
          {FORMAT_ROWS.map(({ time, description }) => (
            <div key={time}><dt>{time}</dt><dd>{description}</dd></div>
          ))}
        </dl>
        <ul className={styles.sources}>
          {FORMAT_SOURCES.map((source) => <li key={source.label}><SourceNote source={source} /></li>)}
        </ul>
        <ul className={styles.links}>
          <li><Link to={ROUTES.dmat}>{START_COPY.guide}</Link></li>
          <li><a href={SOURCES.dmatPreparation.url} target="_blank" rel="noopener">{START_COPY.preparation}</a></li>
        </ul>
      </section>
      <section>
        <h2>{START_COPY.about}</h2>
        <p>{START_COPY.independence}</p>
        <p>{START_COPY.questions}</p>
        <p>{START_COPY.difficulty}</p>
        <p>{START_COPY.academicSet(MOCK_COUNT)}</p>
        <p>{START_COPY.figures}</p>
      </section>
    </div>
  );
}

export default function Start({
  waiting,
  storageFailed,
  history,
  historySaveFailed,
  preset,
  onPrepare,
  onStart,
  onResume,
  onDiscard,
  onClearHistory,
}: StartProps) {
  const presetKey = [preset?.mode, preset?.choice.mock, preset?.choice.section, preset?.choice.passage, preset?.choice.tag].join(':');

  return (
    <section className={styles.start}>
      <ContentContainer width="wide">
        <PageHeader variant="regular" title={PAGE_COPY.title} introduction={PAGE_COPY.introduction} />
        {waiting && <ResumeBanner session={waiting} onResume={onResume} onDiscard={onDiscard} />}
        <div className={styles.grid}>
          <div className={styles.mainColumn}>
            <Slip key={presetKey} preset={preset} storageFailed={storageFailed} onPrepare={onPrepare} onStart={onStart} />
            {history && onClearHistory && (
              <PracticeHistory
                className={styles.historyWrap}
                history={history}
                saveFailed={historySaveFailed}
                onClear={onClearHistory}
              />
            )}
          </div>
          <TestNotes />
        </div>
        <p className={styles.privacy}>{START_COPY.privacy}{' '}<Link to={ROUTES.privacy}>{START_COPY.privacyLink}</Link></p>
      </ContentContainer>
    </section>
  );
}
