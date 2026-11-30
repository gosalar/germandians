import { useEffect, useState, useSyncExternalStore } from 'react';

import { withDraftLock } from './draftLock';
import { mergeDraft, sameDraft } from './mergeDraft';

interface DraftAdapter<T> {
  key: string;
  empty: () => T;
  read: () => { value: T; failed: boolean; discarded?: boolean };
  write: (value: T) => boolean;
  clear?: () => boolean;
  normalise?: (value: T) => T;
  valid?: (value: T) => boolean;
}

type SaveResult = 'saved' | 'failed' | 'conflict';
type Edit<T> = { basis: T; value: T; clear: boolean };

function applyEdits<T>(saved: T, edits: Edit<T>[]) {
  let value = saved;
  let conflict = false;
  for (const edit of edits) {
    if (edit.clear) {
      // Clear means the whole draft, including rows added while confirmation was open.
      conflict ||= !sameDraft(value, edit.basis) && !sameDraft(value, edit.value);
      value = edit.value;
    } else {
      const merged = mergeDraft(edit.basis, edit.value, value);
      conflict ||= merged.conflict;
      value = merged.value;
    }
  }
  return { value, conflict };
}

function createDraftStore<T>(adapter: DraftAdapter<T>) {
  let state = { value: adapter.empty(), failed: false, discarded: false, conflict: false };
  let edits: Edit<T>[] = [];
  let competing: { value: T } | undefined;
  let loaded = false;
  const listeners = new Set<() => void>();

  function update(patch: Partial<typeof state>) {
    state = { ...state, ...patch };
    for (const listener of listeners) listener();
  }

  function load() {
    if (loaded) return;
    loaded = true;
    const stored = adapter.read();
    update({ value: stored.value, failed: stored.failed, discarded: !!stored.discarded });
  }

  async function persist(): Promise<SaveResult> {
    try {
      return await withDraftLock(adapter.key, (): SaveResult => {
        if (!edits.length) return 'saved';
        if (competing) return 'conflict';
        const saved = adapter.read();
        if (saved.failed) throw new Error('Draft read failed');
        const candidate = applyEdits(saved.value, edits);
        if (candidate.conflict || (adapter.valid && !adapter.valid(candidate.value))) {
          competing = { value: saved.value };
          update({ conflict: true, failed: false });
          return 'conflict';
        }
        const value = adapter.normalise ? adapter.normalise(candidate.value) : candidate.value;
        const clearing = edits.at(-1)?.clear && sameDraft(value, adapter.empty());
        const ok = clearing && adapter.clear ? adapter.clear() : adapter.write(value);
        if (!ok) throw new Error('Draft write failed');
        edits = [];
        update({ value, failed: false, discarded: false, conflict: false });
        return 'saved';
      });
    } catch {
      update({ failed: true });
      return 'failed';
    }
  }

  function edit(next: T, basis: T, clear: boolean): Promise<SaveResult> {
    load();
    const change = { basis, value: next, clear };
    // Publish locally before requesting the lock so typing never waits on another tab.
    const optimistic = applyEdits(state.value, [change]).value;
    const last = edits.at(-1);
    if (last && !last.clear && !clear && sameDraft(last.value, basis)) {
      // During a conflict or a blocked save, retain the net edit instead of a
      // separate full worksheet for every keystroke.
      last.value = next;
    } else {
      edits.push(change);
    }
    const local = adapter.valid && !adapter.valid(optimistic) ? next : optimistic;
    update({ value: local, discarded: false });
    return competing ? Promise.resolve('conflict') : persist();
  }

  function keepMine() {
    if (!competing) return;
    const candidate = applyEdits(competing.value, edits).value;
    // A combined worksheet can fail its schema (for example an allocation to a
    // deleted area). In that case the visitor's own complete version stays valid.
    const next = adapter.valid && !adapter.valid(candidate) ? state.value : candidate;
    edits = [{ basis: competing.value, value: next, clear: edits.some((item) => item.clear) }];
    competing = undefined;
    update({ conflict: false });
    void persist();
  }

  function useSaved() {
    const saved = adapter.read();
    if (saved.failed) {
      update({ failed: true });
      return;
    }
    edits = [];
    competing = undefined;
    update({ value: saved.value, failed: false, discarded: !!saved.discarded, conflict: false });
  }

  return {
    load, edit, useSaved, keepMine,
    snapshot: () => state,
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
  };
}

export function useSharedDraft<T>(adapter: DraftAdapter<T>) {
  const [store] = useState(() => createDraftStore(adapter));
  const state = useSyncExternalStore(store.subscribe, store.snapshot, store.snapshot);
  useEffect(() => { store.load(); }, [store]);

  return {
    ...state,
    change: (next: T, basis: T = state.value) => store.edit(next, basis, false),
    clear: (basis: T = state.value) => store.edit(adapter.empty(), basis, true),
    useSaved: store.useSaved,
    keepMine: store.keepMine,
  };
}
