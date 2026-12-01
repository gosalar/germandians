import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { DMAT_RULE_VALUES } from '../../../../src/utils/applicationFacts.ts';
import {
  NOT_SURE,
  QUESTION_BY_ID,
  REQUIREMENT_FOLLOW_UPS,
  REQUIREMENT_QUESTIONS,
  semestersWording,
  type AnswerId,
} from '../../../../src/utils/requirements/questions.ts';

/**
 * The question data drives the questionnaire, the decision logic and the enquiry summary. Values are
 * stable ids, so the wiring is pinned here: every question has a "not sure", ids are unique and
 * complete, and the copy that depends on a dated official fact names it.
 */

describe('requirement questions', () => {
  test('has the six main questions in order', () => {
    assert.deepEqual(
      REQUIREMENT_QUESTIONS.map((question) => question.id),
      ['stage', 'length', 'field', 'language', 'aps', 'shortlist'],
    );
  });

  test('every question and follow-up offers a "not sure" value', () => {
    for (const question of [...REQUIREMENT_QUESTIONS, ...REQUIREMENT_FOLLOW_UPS]) {
      assert.ok(
        question.options.some((option) => option.value === NOT_SURE),
        `${question.id} has no not-sure option`,
      );
    }
  });

  test('ids are unique across questions and follow-ups, and QUESTION_BY_ID covers all of them', () => {
    const ids = [...REQUIREMENT_QUESTIONS, ...REQUIREMENT_FOLLOW_UPS].map((question) => question.id);
    assert.equal(new Set(ids).size, ids.length, 'duplicate question id');
    assert.deepEqual(Object.keys(QUESTION_BY_ID).sort(), [...ids].sort());
  });

  test('every option and summary carries non-empty text', () => {
    for (const question of [...REQUIREMENT_QUESTIONS, ...REQUIREMENT_FOLLOW_UPS]) {
      assert.ok(question.summary.trim(), `${question.id} has no summary label`);
      for (const option of question.options) {
        assert.ok(option.label.trim(), `${question.id}/${option.value} has no label`);
      }
    }
  });

  test('follow-ups attach to a real question', () => {
    const ids = new Set(REQUIREMENT_QUESTIONS.map((question) => question.id as AnswerId));
    for (const followUp of REQUIREMENT_FOLLOW_UPS) {
      assert.ok(ids.has(followUp.after), `${followUp.id} follows an unknown question`);
    }
  });

  test('semestersWording names the official threshold for each degree length', () => {
    for (const length of ['3-year', '4-year'] as const) {
      const count = DMAT_RULE_VALUES.semesterThresholds[length];
      assert.match(semestersWording(length).text, new RegExp(`\\b${count}\\b`));
      assert.match(semestersWording(length).summary, new RegExp(`\\b${count}\\b`));
    }
    assert.notEqual(semestersWording('3-year').text, semestersWording('4-year').text);
  });

  test('the facts-dependent copy reads the shared official values', () => {
    const jee = REQUIREMENT_FOLLOW_UPS.find((followUp) => followUp.id === 'jee')!;
    assert.ok(jee.text.includes(DMAT_RULE_VALUES.jeeExams));

    const apsDate = REQUIREMENT_FOLLOW_UPS.find((followUp) => followUp.id === 'apsDate')!;
    assert.ok(apsDate.text.includes(DMAT_RULE_VALUES.transitionDate));
    assert.ok(apsDate.summary.includes(DMAT_RULE_VALUES.transitionDate));
  });

  test('the JEE follow-up distinguishes both passes from one or neither', () => {
    const jee = REQUIREMENT_FOLLOW_UPS.find((followUp) => followUp.id === 'jee')!;
    const labels = jee.options.map((option) => option.label);
    assert.ok(labels.some((label) => /both/i.test(label)));
    assert.ok(labels.some((label) => /one or neither/i.test(label)));
  });
});
