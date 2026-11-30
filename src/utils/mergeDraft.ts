// These drafts contain plain JSON. Collection identity is stable across tabs and schema versions.
function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function sameDraft(left: unknown, right: unknown): boolean {
  if (Object.is(left, right)) return true;
  if (Array.isArray(left) && Array.isArray(right)) {
    return left.length === right.length && left.every((item, index) => sameDraft(item, right[index]));
  }
  if (!record(left) || !record(right)) return false;
  const keys = Object.keys(left);
  return keys.length === Object.keys(right).length &&
    keys.every((key) => Object.hasOwn(right, key) && sameDraft(left[key], right[key]));
}

function byIdentity(items: unknown[]): Map<string, unknown> {
  return new Map<string, unknown>(items.map((item) => {
    if (typeof item === 'string') return [item, item];
    if (record(item)) {
      const id = item.id ?? item.areaId;
      if (typeof id === 'string') return [id, item];
    }
    throw new Error('Draft collection item has no stable identity');
  }));
}

/** The candidate keeps local choices at disputed fields. Callers must resolve a conflict before writing. */
export function mergeDraft<T>(base: T, mine: T, saved: T): { value: T; conflict: boolean } {
  let conflict = false;

  function merge(previous: unknown, local: unknown, other: unknown): unknown {
    if (sameDraft(local, previous)) return other;
    if (sameDraft(other, previous) || sameDraft(local, other)) return local;

    if (Array.isArray(previous) && Array.isArray(local) && Array.isArray(other)) {
      const original = byIdentity(previous);
      const proposed = byIdentity(local);
      const latest = byIdentity(other);
      const values: unknown[] = [];
      for (const id of new Set([...latest.keys(), ...proposed.keys()])) {
        const value = merge(original.get(id), proposed.get(id), latest.get(id));
        if (value !== undefined) values.push(value);
      }
      return values;
    }

    if (record(previous) && record(local) && record(other)) {
      const entries = [];
      for (const key of new Set([...Object.keys(other), ...Object.keys(local)])) {
        const value = merge(previous[key], local[key], other[key]);
        if (value !== undefined) entries.push([key, value]);
      }
      return Object.fromEntries(entries);
    }

    conflict = true;
    return local;
  }

  const value = merge(base, mine, saved) as T;
  return { value, conflict };
}
