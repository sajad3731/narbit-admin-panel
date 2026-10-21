import { toEnglishDigits } from '@/utils/number';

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

  /**
   * Optional input-level normalizer, run after `normalizeSearchInput` and
   * before detection. Unlike the per-field `normalize`, its output IS the
   * `value` returned in the result — i.e. what reaches the backend.
   */
  normalize?: (value: string) => string;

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

// Characters a copy from a chat app, a PDF or a styled web page drags along
// without showing them: bidi marks/embeddings/isolates, zero-width space, BOM,
// soft hyphen. ZWNJ/ZWJ are left alone — they are part of Persian spelling.
const INVISIBLE_CHARS = /[\u00AD\u061C\u200B\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g;

/**
 * Brings pasted search text to one plain form before detection: NFKC folds
 * "styled" characters (fullwidth `０９`, mathematical bold `𝟎𝟗`, Arabic
 * presentation forms) to their plain letters/digits, Persian/Arabic digits
 * become English, invisible characters are dropped and any Unicode space
 * collapses to a single regular one.
 */
export function normalizeSearchInput(value: string): string {
  return toEnglishDigits(value.normalize('NFKC'))
    .replace(INVISIBLE_CHARS, '')
    .replace(/\s+/g, ' ')
    .trim();
}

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
  const cleaned = normalizeSearchInput(value ?? '');
  const trimmed = config.normalize ? config.normalize(cleaned) : cleaned;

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
