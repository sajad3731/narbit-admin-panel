import { useCallback } from 'react';
import { useSearchParams } from 'react-router';

// ─────────────────────────────────────────────────────────────────────────────

/**
 * Keeps the selected tab of a strip in the URL (`?tab=…`) rather than in
 * component state, which makes a tab a place instead of a gesture: a reload
 * holds it, it survives the Keycloak login round-trip, and anything outside the
 * page — a link, a row action, a notification — can open the page already on
 * the tab it means.
 *
 * The value is written with `replace`, because moving between the tabs of one
 * page is a change of view and not a navigation: Back returns to whatever led
 * to the page rather than walking back through every tab opened on it. Any
 * other query param on the URL is carried over untouched.
 *
 * Pair it with `useGuardedTabs`, which resolves the value the URL asks for
 * against what the role may actually read.
 *
 * @example
 * const [tab, setTab] = useTabParam(DEFAULT_USER_TAB);
 * const { tabs, activeTab } = useGuardedTabs(allTabs, tab);
 */
export function useTabParam(
  fallback: string,
  key: string = 'tab'
): readonly [string, (next: string) => void] {
  const [searchParams, setSearchParams] = useSearchParams();

  const tab = searchParams.get(key) || fallback;

  const setTab = useCallback(
    (next: string) => {
      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev);
          params.set(key, next);
          return params;
        },
        { replace: true }
      );
    },
    [key, setSearchParams]
  );

  return [tab, setTab] as const;
}
