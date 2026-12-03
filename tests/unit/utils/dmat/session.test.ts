import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
  checkAnswer,
  createSession,
  endSection,
  figureRevisionOf,
  goTo,
  mockFor,
  phaseAt,
  reconcile,
  SAMPLER_TASKS,
  sectionIdsFor,
  setAnswer,
  setIdFor,
  setTextSize,
  startNext,
  stopEarly,
  toggleMark,
} from '../../../../src/utils/dmat/session.ts';
import type { StartChoice } from '../../../../src/utils/dmat/types.ts';

/**
 * The practice session is plain data moved by pure functions with `now` injected. These tests pin the
 * section order and set ids, the clock/reconcile transitions (timeouts, pauses, break), and the answer
 * guards. The official timings come from DMAT_FORMAT, so they are derived here rather than retyped.
 */

const MINUTE = 60_000;
const SUBTEST_MS = 25 * MINUTE;
const ACADEMIC_MS = 90 * MINUTE;
const PAUSE_MS = 2 * MINUTE;
const BREAK_MS = 30 * MINUTE;

// In a full mock: figures 0–25, pause, equations 27–52, pause, latin 54–79, then the break.
const LATIN_END = SUBTEST_MS + PAUSE_MS + SUBTEST_MS + PAUSE_MS + SUBTEST_MS;

const full = (choice: StartChoice = {}, returning = false) => createSession('full', choice, 0, returning);
const practice = (choice: StartChoice = {}) => createSession('practice', choice, 0, false);
const section = (choice: StartChoice = {}) => createSession('section', choice, 0, false);

describe('session composition', () => {
  test('a full mock runs all four sections from the same mock, with only the first started', () => {
    const session = full();
    assert.deepEqual(session.sections.map((run) => run.id), ['figures', 'equations', 'latin', 'academic']);
    assert.ok(session.sections.every((run) => run.setId === 'mock'));
    assert.equal(session.sections[0].startedAt, 0);
    assert.deepEqual(session.sections.slice(1).map((run) => run.startedAt), [null, null, null]);
    assert.equal(session.mock, 1);
    assert.equal(session.finishedAt, null);
    assert.equal(session.shownAt, 0);
    assert.equal(session.version, 1);
  });

  test('one section runs the chosen section and mock', () => {
    const session = section({ section: 'latin', mock: 3 });
    assert.deepEqual(session.sections.map((run) => run.id), ['latin']);
    assert.equal(session.sections[0].setId, 'mock');
    assert.equal(session.sections[0].mock, 3);
    assert.equal(session.mock, 3);
  });

  test('practice draws from the practice set, with the tag and no mock', () => {
    const session = practice({ tag: 'movement' });
    assert.deepEqual(session.sections.map((run) => run.id), ['figures']);
    assert.equal(session.sections[0].setId, 'practice');
    assert.equal('mock' in session, false);
    assert.equal(session.practiceTag, 'movement');
  });

  test('the sampler runs one task per Core subtest, without a timer or a break', () => {
    let session = practice({ sampler: true });
    assert.equal(session.sampler, true);
    assert.deepEqual(session.practiceIds, Object.values(SAMPLER_TASKS));
    assert.deepEqual(session.sections.map((run) => run.setId), ['practice', 'practice', 'practice']);
    for (const id of ['figures', 'equations', 'latin'] as const) {
      assert.deepEqual(phaseAt(session, 200 * MINUTE), { kind: 'section', section: id, msLeft: null });
      session = endSection(session, 200 * MINUTE);
    }
    assert.deepEqual(phaseAt(session, 200 * MINUTE), { kind: 'finished' });
    assert.equal(session.breakStartedAt, null);
  });

  test('academic practice draws from the chosen passage and has no tag', () => {
    const session = practice({ section: 'academic', passage: 'p12' });
    assert.equal(session.sections[0].setId, 'p12');
    assert.equal(session.practiceTag, null);
    assert.equal(mockFor('practice', {}), undefined);
  });

  test('a mistakes run keeps its own sections, ids and figure revision', () => {
    const session = practice({
      mistakes: {
        sections: [
          { id: 'figures', setId: 'mock', mock: 2 },
          { id: 'latin', setId: 'mock', mock: 2 },
        ],
        taskIds: ['a', 'b'],
        figureRevision: 1,
      },
    });
    assert.deepEqual(session.sections.map((run) => run.id), ['figures', 'latin']);
    assert.deepEqual(session.practiceIds, ['a', 'b']);
    assert.equal(session.figureRevision, 1);
    assert.equal(session.practiceTag, null);
  });

  test('sectionIdsFor and setIdFor choose the set each mode draws from', () => {
    assert.deepEqual(sectionIdsFor('full', {}), ['figures', 'equations', 'latin', 'academic']);
    assert.deepEqual(sectionIdsFor('section', { section: 'latin' }), ['latin']);
    assert.deepEqual(sectionIdsFor('practice', {}), ['figures']);

    assert.equal(setIdFor('section', 'figures', {}), 'mock');
    assert.equal(setIdFor('practice', 'figures', {}), 'practice');
    assert.equal(setIdFor('practice', 'academic', {}), 'p10');
    assert.equal(setIdFor('practice', 'academic', { passage: 'p12' }), 'p12');
  });

  test('mockFor defaults a timed run to mock 1 and leaves practice without one', () => {
    assert.equal(mockFor('full', {}), 1);
    assert.equal(mockFor('section', { mock: 4 }), 4);
    assert.equal(mockFor('practice', { mock: 4 }), undefined);
    assert.equal(mockFor('practice', { mistakes: { sections: [], taskIds: [] }, mock: 3 }), 3);
  });

  test('a session saved without a figure revision reads the legacy revision', () => {
    assert.equal(figureRevisionOf({}), 1);
    assert.equal(figureRevisionOf({ figureRevision: 2 }), 2);
  });
});

describe('reconcile and phaseAt', () => {
  test('a single section that runs out of time finishes', () => {
    const session = reconcile(section({ section: 'figures' }), SUBTEST_MS);
    assert.equal(session.sections[0].endedAt, SUBTEST_MS);
    assert.equal(session.sections[0].endedBy, 'time');
    assert.equal(session.finishedAt, SUBTEST_MS);
    assert.deepEqual(phaseAt(section({ section: 'figures' }), SUBTEST_MS), { kind: 'finished' });
  });

  test('a full mock shows the pause after a section ends', () => {
    const session = full();
    const reconciled = reconcile(session, SUBTEST_MS);
    assert.equal(reconciled.finishedAt, null, 'a full mock continues after the first section');
    assert.deepEqual(phaseAt(session, SUBTEST_MS), { kind: 'pause', next: 'equations', msLeft: PAUSE_MS });
  });

  test('the next section begins by itself once the pause is over', () => {
    const session = full();
    const reconciled = reconcile(session, SUBTEST_MS + PAUSE_MS);
    assert.equal(reconciled.sections[1].startedAt, SUBTEST_MS + PAUSE_MS);
    assert.deepEqual(phaseAt(session, SUBTEST_MS + PAUSE_MS), {
      kind: 'section',
      section: 'equations',
      msLeft: SUBTEST_MS,
    });
  });

  test('the break starts after the last Core section and never advances on its own', () => {
    const session = full();
    const duringBreak = LATIN_END + BREAK_MS;
    const reconciled = reconcile(session, duringBreak);
    assert.equal(reconciled.sections[2].endedAt, LATIN_END);
    assert.equal(reconciled.breakStartedAt, LATIN_END);
    assert.equal(reconciled.sections[3].startedAt, null, 'the academic module waits for the visitor');
    assert.deepEqual(phaseAt(session, LATIN_END), { kind: 'break', msLeft: BREAK_MS });
    assert.deepEqual(phaseAt(session, duringBreak), { kind: 'break', msLeft: 0 });
  });

  test('practice is never reconciled', () => {
    const session = practice();
    assert.equal(reconcile(session, Number.MAX_SAFE_INTEGER), session);
  });

  test('a practice section has no clock', () => {
    assert.deepEqual(phaseAt(practice({ section: 'academic' }), 0), {
      kind: 'section',
      section: 'academic',
      msLeft: null,
    });
  });
});

describe('answers and marks', () => {
  const answered = () => setAnswer(practice(), 't1', { kind: 'latin', letter: 'A' });

  test('an answer is stored while a section is active', () => {
    assert.deepEqual(answered().answers.t1, { kind: 'latin', letter: 'A' });
  });

  test('an unchanged answer returns the same session', () => {
    const session = setAnswer(practice(), 'e1', { kind: 'equations', values: { A: 7, B: 5 } });
    const same = setAnswer(session, 'e1', { kind: 'equations', values: { B: 5, A: 7 } });
    assert.equal(same, session, 'equation values compare by key, not insertion order');
  });

  test('a checked practice task can no longer be answered', () => {
    const checked = checkAnswer(practice(), 't1');
    assert.deepEqual(checked.checked, ['t1']);
    assert.equal(setAnswer(checked, 't1', { kind: 'latin', letter: 'A' }), checked);
  });

  test('checking is practice only', () => {
    const session = section({ section: 'figures' });
    assert.equal(checkAnswer(session, 't1'), session);
  });

  test('no answer is accepted once the session has finished', () => {
    const finished = stopEarly(practice(), 1_000);
    assert.equal(setAnswer(finished, 't1', { kind: 'latin', letter: 'A' }), finished);
  });

  test('a mark toggles on and off', () => {
    const marked = toggleMark(practice(), 't1');
    assert.deepEqual(marked.marked, ['t1']);
    assert.deepEqual(toggleMark(marked, 't1').marked, []);
  });

  test('the text size changes only when it differs', () => {
    const session = practice();
    assert.equal(setTextSize(session, 0), session);
    assert.equal(setTextSize(session, 2).textSize, 2);
  });
});

describe('moving within a section', () => {
  test('going to a screen books the time spent on the one before it', () => {
    const moved = goTo(practice(), 2, 5_000);
    assert.equal(moved.position.figures, 2);
    assert.equal(moved.timeOn['figures:0'], 5_000);
    assert.equal(moved.shownAt, 5_000);
  });

  test('the same screen, a negative index, or a finished test is a no-op', () => {
    const moved = goTo(practice(), 2, 5_000);
    assert.equal(goTo(moved, 2, 9_000), moved);
    assert.equal(goTo(practice(), -1, 9_000).position.figures, undefined);
    const finished = stopEarly(practice(), 1_000);
    assert.equal(goTo(finished, 1, 2_000), finished);
  });
});

describe('ending sections', () => {
  test('ending the only practice section finishes the test', () => {
    const session = endSection(practice(), 1_000);
    assert.equal(session.sections[0].endedBy, 'visitor');
    assert.equal(session.finishedAt, 1_000);
  });

  test('ending a section in a full mock leaves the test running', () => {
    const session = endSection(full(), 1_000);
    assert.equal(session.sections[0].endedBy, 'visitor');
    assert.equal(session.finishedAt, null);
    assert.deepEqual(phaseAt(session, 1_000), { kind: 'pause', next: 'equations', msLeft: PAUSE_MS });
  });

  test('startNext skips a pause and starts the academic module from the break', () => {
    const afterPause = startNext(full(), SUBTEST_MS);
    assert.equal(afterPause.sections[1].startedAt, SUBTEST_MS);

    const afterBreak = startNext(full(), LATIN_END);
    assert.equal(afterBreak.sections[3].startedAt, LATIN_END);
    assert.deepEqual(phaseAt(afterBreak, LATIN_END), {
      kind: 'section',
      section: 'academic',
      msLeft: ACADEMIC_MS,
    });
  });

  test('starting the next section does nothing outside a pause or break', () => {
    const session = full();
    assert.equal(startNext(session, 0), session);
  });

  test('leaving the test finishes it', () => {
    const session = stopEarly(full(), 1_000);
    assert.equal(session.finishedAt, 1_000);
    assert.equal(session.sections[0].endedBy, 'stop');
  });
});
