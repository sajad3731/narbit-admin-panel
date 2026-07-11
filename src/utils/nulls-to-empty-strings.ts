type Options<T> = {
  /** Keys whose `null`/`undefined` values should be left as-is. */
  exclude?: (keyof T)[];
};

/**
 * Returns a shallow copy of `data` with every `null`/`undefined` value replaced
 * by an empty string. Useful before feeding API records into controlled inputs,
 * which warn when given a `null` value.
 *
 * Pass `exclude` to keep specific keys untouched (e.g. numeric ids that should
 * stay nullable).
 */
export const nullsToEmptyStrings = <T extends object>(
  data: T,
  { exclude = [] }: Options<T> = {}
): T => {
  const result = Object.fromEntries(
    Object.entries(data).map(([key, value]) => {
      if (exclude.includes(key as keyof T)) return [key, value];
      return [key, value ?? ''];
    })
  );

  return result as T;
};
