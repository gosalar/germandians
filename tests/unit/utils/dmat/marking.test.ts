import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { markSection, markTask } from '../../../../src/utils/dmat/marking.ts';
import type { SectionRun } from '../../../../src/utils/dmat/session.ts';
import type {
  Answer,
  EquationTask,
  FigureTask,
  LatinTask,
  Passage,
  PassageQuestion,
  SectionContent,
} from '../../../../src/utils/dmat/types.ts';

/**
 * Marking decides right / wrong / unanswered for every dMAT task type. The policy is deliberate:
 * a task is right only when every part is right, and a partly filled task is wrong, not unanswered.
 * These fixtures are minimal shapes; the bank's own checks cover content.
 */

const figureTask: FigureTask = {
  id: 'fig-1',
  kind: 'figures',
  band: 'low',
  tags: ['movement'],
  shapes: ['square'],
  shown: [],
  options5: [],
  options6: [],
  answer: [0, 1],
  explanation: ['A square moves right.'],
};

const equationTask: EquationTask = {
  id: 'eq-1',
  kind: 'equations',
  band: 'medium',
  tags: ['algebra'],
  equations: ['A + B = 12', 'A − B = 2'],
  solution: { A: 7, B: 5 },
  steps: ['Add the equations.'],
};

const latinTask: LatinTask = {
  id: 'lat-1',
  kind: 'latin',
  band: 'high',
  tags: ['latin'],
  givens: [
    ['A', 'B', null, 'D', 'E'],
    ['B', null, 'D', 'E', 'A'],
    [null, 'D', 'E', 'A', 'B'],
    ['D', 'E', 'A', 'B', null],
    ['E', 'A', 'B', null, 'D'],
  ],
  target: [0, 2],
  answer: 'C',
  steps: ['Each letter appears once per row and column.'],
};

const question: PassageQuestion = {
  id: 'q-1',
  type: 'D',
  level: 2,
  stem: 'What happens to the current?',
  options: [
    { text: 'It falls.', why: 'Incorrect: the resistance is lower.' },
    { text: 'It rises.', why: 'Correct: lower total resistance.', correct: true },
    { text: 'It stays the same.', why: 'Incorrect: the resistance changes.' },
    { text: 'It stops.', why: 'Incorrect: the circuit stays closed.' },
  ],
  explanation: 'Lower total resistance raises the current.',
};

const sectionRun = (overrides: Partial<SectionRun> & Pick<SectionRun, 'id'>): SectionRun => ({
  setId: 'mock',
  startedAt: 1_000,
  endedAt: 61_000,
  endedBy: 'visitor',
  ...overrides,
});

describe('markTask — figures', () => {
  test('both picks right is right', () => {
    assert.deepEqual(markTask(figureTask, { kind: 'figures', picks: [0, 1] }), {
      id: 'fig-1',
      verdict: 'right',
      wrongParts: [],
    });
  });

  test('nothing filled is unanswered', () => {
    assert.equal(markTask(figureTask, { kind: 'figures', picks: [null, null] }).verdict, 'unanswered');
  });

  test('a partly filled task is wrong, not unanswered, and names the part', () => {
    const result = markTask(figureTask, { kind: 'figures', picks: [0, null] });
    assert.equal(result.verdict, 'wrong');
    assert.deepEqual(result.wrongParts, ['sixth']);
  });

  test('names every wrong part', () => {
    const result = markTask(figureTask, { kind: 'figures', picks: [2, 2] });
    assert.deepEqual(result.wrongParts, ['fifth', 'sixth']);
  });

  test('a missing or mismatched answer is unanswered', () => {
    assert.equal(markTask(figureTask, undefined).verdict, 'unanswered');
    assert.equal(markTask(figureTask, { kind: 'latin', letter: 'A' }).verdict, 'unanswered');
  });
});

describe('markTask — equations', () => {
  test('every letter right is right', () => {
    const answer: Answer = { kind: 'equations', values: { A: 7, B: 5 } };
    assert.equal(markTask(equationTask, answer).verdict, 'right');
  });

  test('a wrong letter is wrong and named', () => {
    const result = markTask(equationTask, { kind: 'equations', values: { A: 7, B: 6 } });
    assert.equal(result.verdict, 'wrong');
    assert.deepEqual(result.wrongParts, ['B']);
  });

  test('a partly filled task is wrong and names the empty letter', () => {
    const result = markTask(equationTask, { kind: 'equations', values: { A: 7, B: null } });
    assert.equal(result.verdict, 'wrong');
    assert.deepEqual(result.wrongParts, ['B']);
  });

  test('no values at all is unanswered', () => {
    assert.equal(markTask(equationTask, { kind: 'equations', values: {} }).verdict, 'unanswered');
  });

  test('extra letters are ignored', () => {
    const answer: Answer = { kind: 'equations', values: { A: 7, B: 5, Z: 99 } };
    assert.equal(markTask(equationTask, answer).verdict, 'right');
  });
});

describe('markTask — latin', () => {
  test('the right letter is right and any other is wrong', () => {
    assert.equal(markTask(latinTask, { kind: 'latin', letter: 'C' }).verdict, 'right');
    assert.equal(markTask(latinTask, { kind: 'latin', letter: 'A' }).verdict, 'wrong');
  });

  test('a missing answer is unanswered', () => {
    assert.equal(markTask(latinTask, undefined).verdict, 'unanswered');
  });
});

describe('markTask — passage questions', () => {
  test('the option flagged correct is right; another choice is wrong', () => {
    assert.equal(markTask(question, { kind: 'question', option: 1 }).verdict, 'right');
    assert.equal(markTask(question, { kind: 'question', option: 0 }).verdict, 'wrong');
  });

  test('an out-of-range or mismatched answer is wrong, not right', () => {
    assert.equal(markTask(question, { kind: 'question', option: 9 }).verdict, 'wrong');
    assert.equal(markTask(question, { kind: 'figures', picks: [0, 0] }).verdict, 'unanswered');
  });
});

describe('markSection — counts and timing', () => {
  const coreContent: SectionContent = { section: 'figures', tasks: [figureTask, { ...figureTask, id: 'fig-2' }] };

  test('counts verdicts and reports the time used in a timed section', () => {
    const result = markSection(sectionRun({ id: 'figures' }), coreContent, {
      'fig-1': { kind: 'figures', picks: [0, 1] },
    });
    assert.deepEqual(
      { total: result.total, right: result.right, wrong: result.wrong, unanswered: result.unanswered },
      { total: 2, right: 1, wrong: 0, unanswered: 1 },
    );
    assert.equal(result.msUsed, 60_000);
  });

  test('practice has no clock', () => {
    const result = markSection(
      sectionRun({ id: 'figures', setId: 'practice' }),
      coreContent,
      {},
    );
    assert.equal(result.msUsed, null);
  });

  test('a section that never ran has no elapsed time', () => {
    const result = markSection(
      sectionRun({ id: 'figures', startedAt: null, endedAt: null, endedBy: null }),
      coreContent,
      {},
    );
    assert.equal(result.msUsed, null);
  });

  test('an academic section marks questions from every passage', () => {
    const second: PassageQuestion = { ...question, id: 'q-2' };
    const passage: Passage = {
      id: 'p10',
      area: 'Test',
      title: 'Test passage',
      blocks: [],
      questions: [question, second],
    };
    const content: SectionContent = { section: 'academic', passages: [passage] };
    const result = markSection(sectionRun({ id: 'academic' }), content, {
      'q-1': { kind: 'question', option: 1 },
      'q-2': { kind: 'question', option: 0 },
    });
    assert.equal(result.total, 2);
    assert.equal(result.right, 1);
    assert.equal(result.wrong, 1);
    assert.deepEqual(result.tasks.map((task) => task.verdict), ['right', 'wrong']);
  });

  test('academic practice has no clock', () => {
    const passage: Passage = { id: 'p10', area: 'Test', title: 'Test', blocks: [], questions: [question] };
    const result = markSection(
      sectionRun({ id: 'academic', setId: 'p10' }),
      { section: 'academic', passages: [passage] },
      {},
    );
    assert.equal(result.msUsed, null);
    assert.equal(result.unanswered, 1);
  });
});
