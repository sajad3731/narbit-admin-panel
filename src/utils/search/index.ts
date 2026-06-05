export interface SearchFieldConfig<TApiKey extends string = string> {
  type?: string;

  /**
   * Regex for the complete, well-formed value (e.g. a full 11-digit mobile).
   * Used to label a hit as `matched: 'full'`; it does NOT anchor detection.
   */
  regex: RegExp;

  /**
   * Candidate matcher for fan-out detection: "could the whole input be a
   * fragment of this kind of value?" Based on character class + max length,
   * with NO prefix anchoring, so a chunk taken from the middle of a number
   * still qualifies. Falls back to `regex` if omitted.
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

  // ── Fan-out: collect every field whose candidate matcher accepts the input ─
  // No prefix anchoring — a field qualifies on character class + length alone,
  // so a fragment from the middle of a number still matches. Ambiguous input
  // (e.g. a bare digit run) therefore yields several keys; character class and
  // max length are what keep the impossible ones out (a digit run never reaches
  // a name field; a long digit run drops the shorter-capped numeric fields).
  const matches: SearchFieldConfig<TApiKey>[] = [];

  for (const field of sorted) {
    if (textKeys.has(field.apiKey) && wordsCount < minWordsToSearchText) continue;

    const matcher = field.partialRegex ?? field.regex;
    if (matcher.test(getTestValue(field, trimmed))) {
      matches.push(field);
    }
  }

  // Nothing matched → fall back to defaultField if available.
  if (matches.length === 0) {
    return config.defaultField
      ? { mode: 'single', key: config.defaultField, value: trimmed, matched: 'partial' }
      : null;
  }

  // A single candidate → unambiguous. Label 'full' when the complete-value
  // regex also matches, otherwise it is a partial/fragment hit.
  if (matches.length === 1) {
    const field = matches[0];
    const matched = field.regex.test(getTestValue(field, trimmed)) ? 'full' : 'partial';
    return { mode: 'single', key: field.apiKey, value: trimmed, matched };
  }

  // Several candidates → surface them all; each key is searched in parallel.
  return { mode: 'multi', keys: matches.map((f) => f.apiKey), value: trimmed, matched: 'partial' };
}
