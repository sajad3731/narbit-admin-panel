export interface SearchFieldConfig<TApiKey extends string = string> {
  type?: string;

  /** Regex for a definitive/complete match (e.g. full 11-digit mobile) */
  regex: RegExp;

  /**
   * Regex for an early/prefix match (e.g. "0912" → phone).
   * Falls back to `regex` if omitted.
   */
  partialRegex?: RegExp;

  apiKey: TApiKey;

  /** Lower = higher priority */
  priority?: number;

  /**
   * Optional per-field value normalizer applied before regex testing.
   * e.g. strip "IR" prefix before testing SHEBA digits.
   * Does NOT affect the `value` returned in the result.
   */
  normalize?: (value: string) => string;
}

export interface SearchConfig<TApiKey extends string = string> {
  fields: SearchFieldConfig<TApiKey>[];

  /** Fallback when nothing matches */
  defaultField?: TApiKey;

  /**
   * Global minimum character count before detection starts.
   * Default: 3
   */
  minCharsToDetect?: number;

  /**
   * Minimum number of whitespace-separated words required
   * before text fields (fullName / name) are eligible.
   * Default: 3
   */
  minWordsToSearchText?: number;

  /** Keys treated as free-text — governed by `minWordsToSearchText` */
  textKeys?: TApiKey[];
}

export type DetectSearchResult<TApiKey extends string> =
  | { mode: 'single'; key: TApiKey; value: string; matched: 'full' | 'partial' }
  | { mode: 'multi'; keys: TApiKey[]; value: string; matched: 'partial' }
  | null;

// ---------------------------------------------------------------------------

function countWords(input: string): number {
  return input.trim().split(/\s+/).filter(Boolean).length;
}

function getTestValue<TApiKey extends string>(
  field: SearchFieldConfig<TApiKey>,
  trimmed: string
): string {
  return field.normalize ? field.normalize(trimmed) : trimmed;
}

// ---------------------------------------------------------------------------

export function detectSearchType<TApiKey extends string>(
  value: string,
  config: SearchConfig<TApiKey>
): DetectSearchResult<TApiKey> {
  const trimmed = value?.trim() ?? '';

  if (!trimmed) {
    return config.defaultField
      ? { mode: 'single', key: config.defaultField, value: '', matched: 'partial' }
      : null;
  }

  const minChars = config.minCharsToDetect ?? 3;

  // ── Global gate: wait for enough characters before doing any detection ──
  if (trimmed.length < minChars) return null;

  const minWordsToSearchText = config.minWordsToSearchText ?? 3;
  const textKeys = new Set<TApiKey>(config.textKeys ?? ([] as unknown as TApiKey[]));
  const wordsCount = countWords(trimmed);

  const sorted = [...config.fields].sort((a, b) => (a.priority ?? 999) - (b.priority ?? 999));

  // ── Phase 1: definitive full match ──────────────────────────────────────
  for (const field of sorted) {
    if (textKeys.has(field.apiKey) && wordsCount < minWordsToSearchText) continue;

    if (field.regex.test(getTestValue(field, trimmed))) {
      return { mode: 'single', key: field.apiKey, value: trimmed, matched: 'full' };
    }
  }

  // ── Phase 2: early/prefix partial matches ────────────────────────────────
  const partialMatches: TApiKey[] = [];

  for (const field of sorted) {
    if (textKeys.has(field.apiKey) && wordsCount < minWordsToSearchText) continue;

    const pr = field.partialRegex ?? field.regex;
    if (pr.test(getTestValue(field, trimmed))) {
      partialMatches.push(field.apiKey);
    }
  }

  if (partialMatches.length === 1) {
    return { mode: 'single', key: partialMatches[0], value: trimmed, matched: 'partial' };
  }

  if (partialMatches.length > 1) {
    return { mode: 'multi', keys: partialMatches, value: trimmed, matched: 'partial' };
  }

  // ── Phase 3: nothing matched → use defaultField if available ────────────
  return config.defaultField
    ? { mode: 'single', key: config.defaultField, value: trimmed, matched: 'partial' }
    : null;
}
