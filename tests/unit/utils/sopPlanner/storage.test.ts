import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';

import {
  EMPTY_ENTRIES,
  MAX_PART_LENGTH,
  STORAGE_KEY,
  clearEntries,
  clipPartText,
  isOutlineEmpty,
  normaliseEntries,
  readEntries,
  sopOutlineDraft,
  validStoredOutline,
  writeEntries,
} from '@/utils/sopPlanner/storage.ts';

function installMockStorage(initial: Record<string, string> = {}, options: { throwOn?: 'get' | 'set' | 'remove' } = {}) {
  const store = new Map<string, string>(Object.entries(initial));
  const localStorage = {
    getItem(key: string) {
      if (options.throwOn === 'get') throw new Error('blocked');
      return store.has(key) ? store.get(key)! : null;
    },
    setItem(key: string, value: string) {
      if (options.throwOn === 'set') throw new Error('quota');
      store.set(key, value);
    },
    removeItem(key: string) {
      if (options.throwOn === 'remove') throw new Error('readonly');
      store.delete(key);
    },
  };
  Object.defineProperty(globalThis, 'window', {
    value: { localStorage },
    configurable: true,
    writable: true,
  });
  return store;
}

afterEach(() => {
  delete (globalThis as { window?: unknown }).window;
});

describe('sopPlanner/storage', () => {
  it('validates v1 outlines and rejects extra keys or overlong text', () => {
    assert.equal(validStoredOutline({ version: 1, entries: EMPTY_ENTRIES }), true);
    assert.equal(validStoredOutline({ version: 2, entries: EMPTY_ENTRIES }), false);
    assert.equal(validStoredOutline({ version: 1, entries: EMPTY_ENTRIES, extra: true }), false);
    assert.equal(
      validStoredOutline({
        version: 1,
        entries: { ...EMPTY_ENTRIES, record: 'x'.repeat(MAX_PART_LENGTH + 1) },
      }),
      false,
    );
  });

  it('preserves seeded v1 whitespace/newlines and cleans up legacy recovery key on clear', () => {
    const entries = {
      ...EMPTY_ENTRIES,
      'why-subject': '  Line 1\n\nLine 2  ',
    };
    const store = installMockStorage({
      [STORAGE_KEY]: JSON.stringify({ version: 1, entries }),
      'germandians:sop-planner-recovery': JSON.stringify({ version: 1, conflicts: {} }),
    });

    assert.deepEqual(readEntries(), { entries, failed: false, discarded: false });
    assert.equal(clearEntries(), true);
    assert.equal(store.has(STORAGE_KEY), false);
    assert.equal(store.has('germandians:sop-planner-recovery'), false);
  });

  it('discards corrupt storage payloads and reports discarded=true', () => {
    const store = installMockStorage({ [STORAGE_KEY]: '{broken' });
    assert.deepEqual(readEntries(), { entries: EMPTY_ENTRIES, failed: false, discarded: true });
    assert.equal(store.has(STORAGE_KEY), false);
  });

  it('removes key when writing empty outline and reports failure when storage throws', () => {
    const store = installMockStorage({
      [STORAGE_KEY]: JSON.stringify({ version: 1, entries: { ...EMPTY_ENTRIES, next: 'Research' } }),
    });
    assert.equal(writeEntries(EMPTY_ENTRIES), true);
    assert.equal(store.has(STORAGE_KEY), false);

    installMockStorage({}, { throwOn: 'set' });
    assert.equal(writeEntries({ ...EMPTY_ENTRIES, next: 'Research' }), false);

    installMockStorage({}, { throwOn: 'remove' });
    assert.equal(clearEntries(), false);
  });

  it('clips oversized entries in normaliseEntries and exposes a valid DraftAdapter', () => {
    const long = 'a'.repeat(MAX_PART_LENGTH + 25);
    assert.equal(clipPartText(long).length, MAX_PART_LENGTH);
    const normalised = normaliseEntries({ ...EMPTY_ENTRIES, beyond: long });
    assert.equal(normalised.beyond.length, MAX_PART_LENGTH);
    assert.equal(isOutlineEmpty(EMPTY_ENTRIES), true);
    assert.equal(sopOutlineDraft.key, STORAGE_KEY);
    assert.equal(sopOutlineDraft.valid(normalised), true);
    assert.equal(sopOutlineDraft.valid({ ...EMPTY_ENTRIES, beyond: long }), false);
  });
});
