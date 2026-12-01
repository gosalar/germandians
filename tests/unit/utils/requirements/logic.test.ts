import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
  dmatOutcome,
  nextSteps,
  stampedTopics,
  summaryLines,
  visibleFollowUps,
  withAnswer,
} from '../../../../src/utils/requirements/logic.ts';
import {
  NOT_SURE,
  QUESTION_BY_ID,
  semestersWording,
  type AnswerId,
  type RequirementsAnswers,
} from '../../../../src/utils/requirements/questions.ts';

/**
 * The /requirements rules as pure functions. The invariants worth protecting are the ones the guide
 * promises: follow-ups show only when they apply, hidden answers are ignored everywhere, a reported
 * outcome outranks an uncertainty, and the slip and summary agree.
 */

const answers = (value: RequirementsAnswers): RequirementsAnswers => value;

const optionLabel = (id: AnswerId, value: string) =>
  (QUESTION_BY_ID[id].options as readonly { value: string; label: string }[]).find((option) => option.value === value)!.label;

/** The enquiry summary line for one answer, with follow-up A's length-specific wording. */
const summaryLine = (id: AnswerId, value: string) =>
  `${id === 'semesters' ? semestersWording('3-year').summary : QUESTION_BY_ID[id].summary}: ${optionLabel(id, value)}`;

describe('visibleFollowUps', () => {
  test('shows nothing until the degree field is answered', () => {
    assert.deepEqual(visibleFollowUps(answers({})), []);
    assert.deepEqual(visibleFollowUps(answers({ aps: 'applied' })), []);
  });

  test('shows the open-rule follow-ups in order', () => {
    const open = answers({ field: 'dmat-field', aps: 'not-started', stage: 'still-studying', length: '3-year' });
    assert.deepEqual(visibleFollowUps(open), ['semesters', 'confirmedProgramme', 'jee']);
    assert.deepEqual(visibleFollowUps(answers({ ...open, aps: 'applied' })), [
      'semesters',
      'confirmedProgramme',
      'jee',
      'apsDate',
    ]);
  });

  test('a reported certificate settles the dMAT question without the exemption follow-ups', () => {
    const open = answers({ field: 'dmat-field', aps: 'not-started', stage: 'still-studying', length: '3-year' });
    assert.deepEqual(visibleFollowUps(answers({ ...open, aps: 'certificate' })), ['semesters']);
  });

  test('the semester threshold shows only for a 3- or 4-year degree', () => {
    assert.deepEqual(visibleFollowUps(answers({ field: 'dmat-field', stage: 'still-studying', length: 'other' })), [
      'confirmedProgramme',
      'jee',
    ]);
    assert.deepEqual(visibleFollowUps(answers({ field: 'dmat-field', stage: 'awaiting-documents', length: '3-year' })), [
      'confirmedProgramme',
      'jee',
    ]);
  });
});

describe('withAnswer', () => {
  test('clears a follow-up that its answer hides', () => {
    let state = answers({ field: 'dmat-field', aps: 'applied' });
    state = withAnswer(state, 'apsDate', 'yes');
    assert.equal(state.apsDate, 'yes');
    state = withAnswer(state, 'aps', 'not-started');
    assert.equal('apsDate' in state, false);
  });

  test('clears the semester answer whenever the degree length changes', () => {
    let state = answers({ field: 'dmat-field', stage: 'still-studying', length: '3-year' });
    state = withAnswer(state, 'semesters', 'yes');
    assert.equal(state.semesters, 'yes');
    state = withAnswer(state, 'length', '4-year');
    assert.equal('semesters' in state, false);
  });

  test('clears an answer set to undefined', () => {
    const cleared = withAnswer(answers({ field: 'dmat-field', aps: 'not-started' }), 'aps', undefined);
    assert.equal('aps' in cleared, false);
  });

  test('keeps answers to questions that are still visible', () => {
    const state = withAnswer(answers({ field: 'dmat-field', aps: 'applied' }), 'apsDate', 'yes');
    assert.equal(state.apsDate, 'yes');
  });
});

describe('dmatOutcome', () => {
  test('is null only when neither the field nor APS is answered', () => {
    assert.equal(dmatOutcome(answers({})), null);
    assert.equal(dmatOutcome(answers({ aps: 'not-started' })), 'unknown');
  });

  test('a reported exemption outranks every open question', () => {
    assert.equal(dmatOutcome(answers({ aps: 'certificate', field: 'other-field' })), 'aps-completed');
    assert.equal(dmatOutcome(answers({ field: 'other-field' })), 'other-field');
    assert.equal(dmatOutcome(answers({ field: 'dmat-field', aps: 'applied', apsDate: 'yes' })), 'transition');
    assert.equal(dmatOutcome(answers({ field: 'dmat-field', jee: 'yes' })), 'passed-jee');
    assert.equal(dmatOutcome(answers({ field: 'dmat-field', confirmedProgramme: 'yes' })), 'confirmed-programme');
    assert.equal(
      dmatOutcome(answers({ field: 'dmat-field', stage: 'still-studying', length: '3-year', semesters: 'yes' })),
      'early-semesters',
    );
  });

  test('a reported outcome beats an uncertainty about another exemption', () => {
    assert.equal(
      dmatOutcome(answers({ field: 'dmat-field', aps: 'applied', apsDate: 'yes', jee: NOT_SURE })),
      'transition',
    );
  });

  test('an explicit unknown asks for a check before a decision', () => {
    assert.equal(dmatOutcome(answers({ field: 'dmat-field', jee: NOT_SURE })), 'jee-unknown');
    assert.equal(
      dmatOutcome(answers({ field: 'dmat-field', aps: 'applied', apsDate: NOT_SURE })),
      'exemption-unknown',
    );
  });

  test('the field alone decides the remaining outcomes', () => {
    assert.equal(dmatOutcome(answers({ field: 'mix' })), 'mixed-degree');
    assert.equal(dmatOutcome(answers({ field: 'dmat-field' })), 'may-need');
    assert.equal(dmatOutcome(answers({ field: NOT_SURE })), 'unknown');
  });
});

describe('nextSteps', () => {
  test('is empty with no answers', () => {
    assert.deepEqual(nextSteps(answers({})), []);
  });

  test('has at most one step per area, sorted by label then area', () => {
    const steps = nextSteps(
      answers({
        stage: 'documents-in-hand',
        length: '3-year',
        field: 'dmat-field',
        language: 'english',
        aps: 'applied',
        shortlist: 'not-yet',
      }),
    );
    assert.deepEqual(steps.map((step) => step.id), [
      'aps-applied',
      'dmat-may-need',
      'completion-in-hand',
      'shortlist-start',
      'recognition-check',
      'language-certificates',
    ]);
    assert.equal(new Set(steps.map((step) => step.area)).size, steps.length);
  });

  test('"Not sure" never becomes a does-not-apply step', () => {
    const steps = nextSteps(
      answers({
        field: NOT_SURE,
        aps: NOT_SURE,
        stage: NOT_SURE,
        length: NOT_SURE,
        language: NOT_SURE,
        shortlist: NOT_SURE,
      }),
    );
    assert.equal(steps.length, 6);
    assert.ok(steps.every((step) => step.label === 'find-out'));
  });
});

describe('stampedTopics', () => {
  test('a does-not-apply step stamps nothing', () => {
    assert.deepEqual([...stampedTopics(nextSteps(answers({ field: 'other-field' })))], []);
  });

  test('stamps the topic of every step that applies', () => {
    assert.deepEqual(
      [...stampedTopics(nextSteps(answers({ field: 'other-field', shortlist: 'not-yet' })))],
      ['subject-credits'],
    );
    assert.deepEqual([...stampedTopics(nextSteps(answers({ aps: 'certificate' })))], ['aps-dmat']);
  });
});

describe('summaryLines', () => {
  test('lists answered, visible questions in display order with their labels', () => {
    const lines = summaryLines(
      answers({
        stage: 'still-studying',
        length: '3-year',
        field: 'dmat-field',
        semesters: 'yes',
        confirmedProgramme: 'no',
        jee: 'no',
        language: 'english',
        aps: 'applied',
        apsDate: 'no',
        shortlist: 'yes',
      }),
    );
    assert.deepEqual(lines, [
      summaryLine('stage', 'still-studying'),
      summaryLine('length', '3-year'),
      summaryLine('field', 'dmat-field'),
      summaryLine('semesters', 'yes'),
      summaryLine('confirmedProgramme', 'no'),
      summaryLine('jee', 'no'),
      summaryLine('language', 'english'),
      summaryLine('aps', 'applied'),
      summaryLine('apsDate', 'no'),
      summaryLine('shortlist', 'yes'),
    ]);
  });

  test('leaves out unanswered questions', () => {
    assert.deepEqual(summaryLines(answers({ field: 'dmat-field', aps: 'not-started' })), [
      summaryLine('field', 'dmat-field'),
      summaryLine('aps', 'not-started'),
    ]);
  });

  test('a hidden answer never reaches the summary, the slip or the outcome', () => {
    const stale = answers({ field: 'other-field', aps: 'applied', apsDate: 'yes' });
    assert.equal(dmatOutcome(stale), 'other-field');
    assert.ok(!nextSteps(stale).some((step) => step.id === 'dmat-transition'));
    assert.ok(!summaryLines(stale).some((line) => line.includes('APS registration')));
  });
});
