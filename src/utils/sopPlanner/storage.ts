import { SOP_PART_IDS, type SopOutlineEntries, type SopPartId } from './types.ts';

/**
 * Browser-only storage adapter for the five-part SOP outline (`germandians:sop-planner`).
 * Every read, write and removal is wrapped in try/catch because storage may be blocked, full or
 * unavailable. Multi-tab merging and conflict detection are handled by `useSharedDraft`.
 */
export const STORAGE_KEY = 'germandians:sop-planner';
const LEGACY_RECOVERY_STORAGE_KEY = 'germandians:sop-planner-recovery';
export const MAX_PART_LENGTH = 20_000;

export interface StoredSopOutline {
  readonly version: 1;
  readonly entries: SopOutlineEntries;
}

export const EMPTY_ENTRIES: SopOutlineEntries = {
  'why-subject': '',
  record: '',
  beyond: '',
  'why-programme': '',
  next: '',
};

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isPartId = (key: string): key is SopPartId =>
  (SOP_PART_IDS as readonly string[]).includes(key);

export function clipPartText(value: string): string {
  return value.length > MAX_PART_LENGTH ? value.slice(0, MAX_PART_LENGTH) : value;
}

export function isOutlineEmpty(entries: SopOutlineEntries): boolean {
  return SOP_PART_IDS.every((id) => entries[id].length === 0);
}

export function normaliseEntries(entries: SopOutlineEntries): SopOutlineEntries {
  return {
    'why-subject': clipPartText(entries['why-subject']),
    record: clipPartText(entries.record),
    beyond: clipPartText(entries.beyond),
    'why-programme': clipPartText(entries['why-programme']),
    next: clipPartText(entries.next),
  };
}

/** Validates the persisted v1 JSON shape before the page uses it. */
export function validStoredOutline(value: unknown): value is StoredSopOutline {
  if (!isPlainObject(value) || value.version !== 1 || !isPlainObject(value.entries)) {
    return false;
  }
  const topKeys = Object.keys(value);
  if (topKeys.length !== 2 || !topKeys.every((key) => key === 'version' || key === 'entries')) {
    return false;
  }
  const entryKeys = Object.keys(value.entries);
  if (entryKeys.length !== SOP_PART_IDS.length || !entryKeys.every(isPartId)) {
    return false;
  }
  for (const id of SOP_PART_IDS) {
    const entry = value.entries[id];
    if (typeof entry !== 'string' || entry.length > MAX_PART_LENGTH) {
      return false;
    }
  }
  return true;
}

/** Reads saved entries after mount. Discards malformed or unexpected storage entries cleanly. */
export function readEntries(): { entries: SopOutlineEntries; failed: boolean; discarded: boolean } {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) return { entries: EMPTY_ENTRIES, failed: false, discarded: false };
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = null;
    }
    if (!validStoredOutline(parsed)) {
      try {
        window.localStorage.removeItem(STORAGE_KEY);
      } catch {
        return { entries: EMPTY_ENTRIES, failed: true, discarded: true };
      }
      return { entries: EMPTY_ENTRIES, failed: false, discarded: true };
    }
    return { entries: parsed.entries, failed: false, discarded: false };
  } catch {
    return { entries: EMPTY_ENTRIES, failed: true, discarded: false };
  }
}

/** Persists current entries, or removes the key when all five parts are empty. */
export function writeEntries(entries: SopOutlineEntries): boolean {
  if (isOutlineEmpty(entries)) {
    return clearEntries();
  }
  try {
    const payload: StoredSopOutline = { version: 1, entries: normaliseEntries(entries) };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

/** Removes the saved outline and sweeps any leftover legacy conflict-recovery entry. */
export function clearEntries(): boolean {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    return false;
  }
  try {
    window.localStorage.removeItem(LEGACY_RECOVERY_STORAGE_KEY);
  } catch {
    // Best-effort cleanup of pre-unification recovery key.
  }
  return true;
}

export const sopOutlineDraft = {
  key: STORAGE_KEY,
  empty: (): SopOutlineEntries => ({ ...EMPTY_ENTRIES }),
  read: () => {
    const { entries, failed, discarded } = readEntries();
    return { value: entries, failed, discarded };
  },
  write: writeEntries,
  clear: clearEntries,
  normalise: normaliseEntries,
  valid: (entries: SopOutlineEntries) => validStoredOutline({ version: 1, entries }),
};
