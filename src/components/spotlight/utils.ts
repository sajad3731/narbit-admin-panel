import type { SpotlightItem } from './spotlight-config';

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

  return /mac|iphone|ipad|ipod/i.test(platform) ? '⌘K' : 'Ctrl K';
}
