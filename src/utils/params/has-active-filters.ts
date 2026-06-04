function isFilterValueEmpty(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === 'string') return value.trim() === '';
  if (Array.isArray(value)) {
    return value.length === 0 || value.every((item) => isFilterValueEmpty(item));
  }
  return false;
}

function areFilterValuesEqual(a: unknown, b: unknown): boolean {
  if (isFilterValueEmpty(a) && isFilterValueEmpty(b)) return true;

  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((item, index) => areFilterValuesEqual(item, b[index]));
  }

  return a === b;
}

/** Returns true when at least one filter field differs from its default (empty) value. */
export function hasActiveFormFilters<T extends Record<string, unknown>>(
  values: T,
  defaults: T
): boolean {
  return (Object.keys(defaults) as (keyof T)[]).some(
    (key) => !areFilterValuesEqual(values[key], defaults[key])
  );
}
