import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { mergeDraft, sameDraft } from '../../../src/utils/mergeDraft.ts';

/**
 * mergeDraft is the three-way merge behind the application plan, credit worksheet, budget and arrival
 * checklist. Its rules decide when independent edits merge and when a visitor must resolve a conflict,
 * so each branch is pinned here. Collection identity is a string `id` (or `areaId`).
 */

const item = (id: string, value: number) => ({ id, value });

describe('sameDraft', () => {
  test('ignores object key order but not array order', () => {
    assert.equal(sameDraft({ a: 1, b: 2 }, { b: 2, a: 1 }), true);
    assert.equal(sameDraft([1, 2], [1, 2]), true);
    assert.equal(sameDraft([1, 2], [2, 1]), false);
  });

  test('compares nested values and distinguishes types', () => {
    assert.equal(sameDraft({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] }), true);
    assert.equal(sameDraft({ a: 1 }, { a: '1' } as unknown), false);
    assert.equal(sameDraft(null, undefined), false);
  });

  test('treats same references as equal', () => {
    const value = { a: 1 };
    assert.equal(sameDraft(value, value), true);
  });
});

describe('mergeDraft — whole-value rules', () => {
  test('takes the saved side when the local side is unchanged', () => {
    const base = { a: 1, b: 2 };
    const result = mergeDraft(base, { a: 1, b: 2 }, { a: 9, b: 2 });
    assert.deepEqual(result, { value: { a: 9, b: 2 }, conflict: false });
  });

  test('keeps the local side when the saved side is unchanged', () => {
    const base = { a: 1, b: 2 };
    const result = mergeDraft(base, { a: 5, b: 2 }, { a: 1, b: 2 });
    assert.deepEqual(result, { value: { a: 5, b: 2 }, conflict: false });
  });

  test('does not conflict when both sides made the same change', () => {
    const result = mergeDraft({ a: 1 }, { a: 2 }, { a: 2 });
    assert.deepEqual(result, { value: { a: 2 }, conflict: false });
  });

  test('keeps the local value and flags a conflict when a scalar is disputed', () => {
    const result = mergeDraft({ a: 1 }, { a: 2 }, { a: 3 });
    assert.deepEqual(result, { value: { a: 2 }, conflict: true });
  });
});

describe('mergeDraft — records', () => {
  test('merges independent field edits from both sides', () => {
    const base = { name: 'x', age: 1 };
    const result = mergeDraft(base, { name: 'y', age: 1 }, { name: 'x', age: 2 });
    assert.deepEqual(result, { value: { name: 'y', age: 2 }, conflict: false });
  });

  test('merges nested records field by field', () => {
    const base = { profile: { name: 'x', age: 1 } };
    const result = mergeDraft(
      base,
      { profile: { name: 'y', age: 1 } },
      { profile: { name: 'x', age: 2 } },
    );
    assert.deepEqual(result, { value: { profile: { name: 'y', age: 2 } }, conflict: false });
  });

  test('conflicts on a disputed nested field but keeps independent additions', () => {
    const base: Record<string, unknown> = { a: 1 };
    const result = mergeDraft(base, { a: 2, added: true }, { a: 3, other: 4 });
    assert.equal(result.conflict, true);
    assert.deepEqual(result.value, { a: 2, other: 4, added: true });
  });
});

describe('mergeDraft — collections', () => {
  test('merges independent item edits and additions by id', () => {
    const base = [item('a', 1), item('b', 2)];
    const mine = [item('a', 10), item('b', 2)];
    const saved = [item('a', 1), item('b', 2), item('c', 3)];
    const result = mergeDraft(base, mine, saved);
    assert.deepEqual(result, { value: [item('a', 10), item('b', 2), item('c', 3)], conflict: false });
  });

  test('applies a removal made by the saved side', () => {
    const base = [item('a', 1), item('b', 2)];
    const result = mergeDraft(base, [item('a', 1), item('b', 2)], [item('a', 1)]);
    assert.deepEqual(result, { value: [item('a', 1)], conflict: false });
  });

  test('applies a removal made by the local side', () => {
    const base = [item('a', 1), item('b', 2)];
    const result = mergeDraft(base, [item('a', 1)], [item('a', 1), item('b', 2)]);
    assert.deepEqual(result, { value: [item('a', 1)], conflict: false });
  });

  test('conflicts when both sides change the same item differently', () => {
    const result = mergeDraft([item('a', 1)], [item('a', 2)], [item('a', 3)]);
    assert.deepEqual(result, { value: [item('a', 2)], conflict: true });
  });

  test('uses areaId as the identity when id is absent', () => {
    const area = (areaId: string, value: number) => ({ areaId, value });
    const base = [area('x', 1), area('y', 2)];
    const result = mergeDraft(base, [area('x', 5), area('y', 2)], [area('x', 1), area('y', 6)]);
    assert.deepEqual(result, { value: [area('x', 5), area('y', 6)], conflict: false });
  });

  test('throws on a collection item without a stable identity', () => {
    assert.throws(
      () => mergeDraft([{ value: 1 }], [{ value: 2 }], [{ value: 3 }]),
      /stable identity/,
    );
  });
});
