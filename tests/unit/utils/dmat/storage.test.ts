import assert from 'node:assert/strict';
import { afterEach, describe, test } from 'node:test';

import { createSession, endSection, SAMPLER_TASKS, stopEarly, type Session } from '../../../../src/utils/dmat/session.ts';
import { readSession, STORAGE_KEY } from '../../../../src/utils/dmat/storage.ts';

/**
 * `readSession` validates the whole stored shape before the page treats it as a Session. These tests pin
 * the sampler's rules: its practice ids must be exactly the three `SAMPLER_TASKS`, one per Core section.
 */

const NOW = 1_000_000;
const MOCK_COUNT = 4;

function installStorage(initial: Record<string, string> = {}) {
  const store = new Map<string, string>(Object.entries(initial));
  const localStorage = {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => void store.set(key, value),
    removeItem: (key: string) => void store.delete(key),
  };
  Object.defineProperty(globalThis, 'window', { value: { localStorage }, configurable: true, writable: true });
  return store;
}

/** Stores `session` as the page would and reads it back. */
function roundTrip(session: unknown) {
  const store = installStorage({ [STORAGE_KEY]: JSON.stringify(session) });
  return { ...readSession(NOW, MOCK_COUNT), kept: store.has(STORAGE_KEY) };
}

const sampler = (): Session => createSession('practice', { sampler: true }, NOW - 1_000, false);

afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
});

describe('dmat/storage sampler sessions', () => {
  test('accepts a new sampler session with the three sampler tasks', () => {
    const session = sampler();
    assert.deepEqual(session.practiceIds, Object.values(SAMPLER_TASKS));
    const read = roundTrip(session);
    assert.equal(read.failed, false);
    assert.equal(read.kept, true);
    assert.deepEqual(read.session, session);
  });

  test('accepts a sampler session part way through and one that has finished', () => {
    const second = endSection(sampler(), NOW - 500);
    assert.equal(second.sections[1].startedAt, NOW - 500);
    assert.deepEqual(roundTrip(second).session, second);

    const finished = stopEarly(second, NOW - 100);
    assert.equal(finished.finishedAt, NOW - 100);
    assert.deepEqual(roundTrip(finished).session, finished);
  });

  test('rejects and removes a sampler session whose practice ids differ from SAMPLER_TASKS', () => {
    const [figures, equations, latin] = Object.values(SAMPLER_TASKS);
    const variants = {
      replaced: [figures, equations, 'practice-L-l2'],
      missing: [figures, equations],
      extra: [figures, equations, latin, 'practice-F-l3'],
      duplicated: [figures, figures, latin],
    };
    for (const [name, practiceIds] of Object.entries(variants)) {
      const read = roundTrip({ ...sampler(), practiceIds });
      assert.equal(read.session, null, `${name} ids should be rejected`);
      assert.equal(read.failed, false, name);
      assert.equal(read.kept, false, `${name} entry should be removed`);
    }
  });

  test('rejects a sampler session whose sections are out of order or draw from another set', () => {
    const session = sampler();
    const [first, second, third] = session.sections;
    assert.equal(roundTrip({ ...session, sections: [first, third, second] }).session, null);
    assert.equal(roundTrip({ ...session, sections: [{ ...first, setId: 'mock', mock: 1 }, second, third] }).session, null);
    assert.equal(roundTrip({ ...session, mock: 1 }).session, null);
  });
});
