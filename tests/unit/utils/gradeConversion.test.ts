import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
  EMPTY_MARKS,
  GRADE_COPY,
  calculateGermanGrade,
  convertMarks,
  markLines,
  parseScoreInput,
  validateMarks,
} from '../../../src/utils/gradeConversion.ts';

/**
 * The Modified Bavarian formula is shared by /check and /requirements and feeds every enquiry summary,
 * so its parsing, validation, truncation and copy contract are pinned here rather than only through
 * the browser suite.
 */

describe('parseScoreInput', () => {
  test('reads whole and decimal numbers, with either decimal separator', () => {
    assert.equal(parseScoreInput('7.4'), 7.4);
    assert.equal(parseScoreInput('7,4'), 7.4);
    assert.equal(parseScoreInput(' 10 '), 10);
    assert.equal(parseScoreInput('.5'), 0.5);
    assert.equal(parseScoreInput('1e2'), 100);
  });

  test('treats blank and non-numeric input as NaN', () => {
    assert.ok(Number.isNaN(parseScoreInput('')));
    assert.ok(Number.isNaN(parseScoreInput('   ')));
    assert.ok(Number.isNaN(parseScoreInput('abc')));
    assert.ok(Number.isNaN(parseScoreInput(',')), 'a lone separator is not a number');
  });
});

describe('calculateGermanGrade', () => {
  test('converts with the formula and truncates to one decimal', () => {
    assert.equal(calculateGermanGrade(7.4, 10, 4), 2.3);
    assert.equal(calculateGermanGrade(7.4, 10, 5), 2.5);
    assert.equal(calculateGermanGrade(5, 10, 4), 3.5);
    // 1 + 3 × 2.55 / 6 = 2.275, truncated (not rounded) to 2.2.
    assert.equal(calculateGermanGrade(7.45, 10, 4), 2.2);
  });

  test('maps the maximum and minimum passing marks to the scale ends', () => {
    assert.equal(calculateGermanGrade(10, 10, 4), 1.0);
    assert.equal(calculateGermanGrade(4, 10, 4), 4.0);
  });

  test('clamps to the 1.0–4.0 German scale', () => {
    // Above the maximum and below the minimum are rejected before clamping.
    assert.equal(calculateGermanGrade(11, 10, 4), null);
    assert.equal(calculateGermanGrade(3, 10, 4), null);
  });

  test('rejects scales the formula cannot use', () => {
    assert.equal(calculateGermanGrade(5, 10, 0), null, 'a zero minimum would divide by itself');
    assert.equal(calculateGermanGrade(5, 10, 10), null, 'max must exceed min');
    assert.equal(calculateGermanGrade(5, 10, 12), null, 'max below min is invalid');
  });

  test('rejects non-finite input', () => {
    assert.equal(calculateGermanGrade(Number.NaN, 10, 4), null);
    assert.equal(calculateGermanGrade(5, Number.POSITIVE_INFINITY, 4), null);
  });
});

describe('validateMarks', () => {
  test('names every empty field when a value is missing', () => {
    const { errorText, invalidFields } = validateMarks(Number.NaN, 10, 4);
    assert.equal(errorText, GRADE_COPY.incompleteScores);
    assert.deepEqual(invalidFields, { score: true });
  });

  test('rejects a non-positive minimum passing mark', () => {
    const { errorText, invalidFields } = validateMarks(5, 10, 0);
    assert.equal(errorText, GRADE_COPY.minNotPositive);
    assert.deepEqual(invalidFields, { min: true });
  });

  test('requires the maximum to be above the minimum', () => {
    const { errorText, invalidFields } = validateMarks(5, 4, 4);
    assert.equal(errorText, GRADE_COPY.maxNotAboveMin);
    assert.deepEqual(invalidFields, { max: true, min: true });
  });

  test('requires the score to sit between the minimum and maximum', () => {
    const below = validateMarks(3, 10, 4);
    assert.equal(below.errorText, GRADE_COPY.scoreRange(4, 10));
    assert.deepEqual(below.invalidFields, { score: true });

    const above = validateMarks(11, 10, 4);
    assert.equal(above.errorText, GRADE_COPY.scoreRange(4, 10));
    assert.deepEqual(above.invalidFields, { score: true });
  });

  test('accepts a complete, in-range entry', () => {
    assert.deepEqual(validateMarks(5, 10, 4), { errorText: null, invalidFields: {} });
  });
});

describe('convertMarks', () => {
  test('flags and converts nothing while no score is typed', () => {
    const result = convertMarks(EMPTY_MARKS);
    assert.equal(result.grade, null);
    assert.equal(result.gradeFormatted, null);
    assert.equal(result.errorText, null, 'choosing a scale is not an entry');
    assert.deepEqual(result.invalidFields, {});
  });

  test('reports an incomplete entry once a score is typed', () => {
    const result = convertMarks({ score: '7.4', max: '', min: '' });
    assert.equal(result.grade, null);
    assert.equal(result.errorText, GRADE_COPY.incompleteScores);
    assert.deepEqual(result.invalidFields, { max: true, min: true });
  });

  test('converts a complete entry and formats the grade', () => {
    const result = convertMarks({ score: '7.4', max: '10', min: '4' });
    assert.equal(result.grade, 2.3);
    assert.equal(result.gradeFormatted, '2.3');
    assert.equal(result.errorText, null);
  });

  test('accepts a comma decimal separator', () => {
    assert.equal(convertMarks({ score: '7,4', max: '10', min: '4' }).gradeFormatted, '2.3');
  });
});

describe('markLines', () => {
  test('produces the exact summary line for a valid conversion', () => {
    assert.deepEqual(markLines({ score: '7.4', max: '10', min: '4' }), [
      'German grade 2.3 (7.4 / 10, pass 4)',
    ]);
  });

  test('attaches nothing for an invalid or empty conversion', () => {
    assert.deepEqual(markLines({ score: '7.4', max: '', min: '' }), []);
    assert.deepEqual(markLines({ score: '3', max: '10', min: '4' }), []);
    assert.deepEqual(markLines(EMPTY_MARKS), []);
  });

  test('keeps the marks as typed, including a comma separator', () => {
    assert.deepEqual(markLines({ score: '7,4', max: '10', min: '4' }), [
      'German grade 2.3 (7,4 / 10, pass 4)',
    ]);
  });
});
