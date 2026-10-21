import type { HighlightedText } from './result-item';
import type { SpotlightGroup, SpotlightItem } from './spotlight-config';

import match from 'autosuggest-highlight/match';
import parse from 'autosuggest-highlight/parse';

// ----------------------------------------------------------------------

export type SpotlightOption = SpotlightItem & {
  /** Translated `title`. */
  label: string;
  /** Translated group name, rendered as the trailing chip. */
  groupLabel: string;
};

type ApplyFilterProps = {
  query: string;
  inputData: SpotlightOption[];
};

/**
 * Matches against the translated title, the English title (so `users` finds
 * «کاربران» too) the group and the full path — query string included, which
 * makes tab entries such as `/marketing/gift-codes?tab=unique` searchable by
 * their tab name.
 */
export function applyFilter({ inputData, query }: ApplyFilterProps): SpotlightOption[] {
  const keyword = query.trim().toLowerCase();

  if (!keyword) return inputData;

  return inputData.filter(({ label, title, groupLabel, path }) =>
    [label, title, groupLabel, path].some((field) => field.toLowerCase().includes(keyword))
  );
}

// ----------------------------------------------------------------------

/** `⌘K` on macOS, `Ctrl K` everywhere else — display only, both work anywhere. */
export function getShortcutLabel(): string {
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ??
    navigator.userAgent;

  return /mac|iphone|ipad|ipod/i.test(platform) ? 'K⌘' : 'K Ctrl';
}

// ----------------------------------------------------------------------

/** Splits `text` into matched/unmatched chunks so `ResultItem` can bold the hits. */
export function highlightParts(text: string, query: string): HighlightedText {
  return parse(text, match(text, query, { insideWords: true }));
}

// ----------------------------------------------------------------------

export type SpotlightOptionGroup = {
  group: SpotlightGroup;
  /** Translated group name, taken from the first option of the group. */
  groupLabel: string;
  /** Each option paired with its position in the flat list, which is what the keyboard highlight counts in. */
  options: { option: SpotlightOption; index: number }[];
};

/**
 * Buckets a flat, already-filtered list by section, keeping the config order
 * both between groups (first appearance wins) and inside them. `index` stays
 * tied to the flat list so grouped and flat renderings share one highlight.
 */
export function groupOptions(inputData: SpotlightOption[]): SpotlightOptionGroup[] {
  const groups = new Map<SpotlightGroup, SpotlightOptionGroup>();

  inputData.forEach((option, index) => {
    const bucket = groups.get(option.group);

    if (bucket) {
      bucket.options.push({ option, index });
      return;
    }

    groups.set(option.group, {
      group: option.group,
      groupLabel: option.groupLabel,
      options: [{ option, index }],
    });
  });

  return [...groups.values()];
}
