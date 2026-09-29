import type { Permission } from '@/auth/permissions.generated';

import { useMemo } from 'react';

import { useRoles } from '@/auth/context/use-roles';

// ─────────────────────────────────────────────────────────────────────────────

export interface GuardedTab {
  value: string;
  /** Translation key, or the ready label of a tab built in the page itself. */
  label: string;
  /** The single endpoint this tab reads. */
  perm?: Permission;
  /**
   * The endpoints the tab's own children read — a tab that fetches nothing
   * itself is offered for as long as one of the things inside it is readable.
   */
  anyOf?: readonly Permission[];
}

// ─────────────────────────────────────────────────────────────────────────────

/**
 * Keeps a tab strip down to the tabs this role may actually read.
 *
 * The guard sits on the tab that names the endpoint, never on the strip above
 * it: a role that holds one of a page's sections still reaches that section,
 * and only what it cannot read disappears. `activeTab` is `undefined` when the
 * role holds none of them — the strip is then not worth rendering at all.
 *
 * @example
 * const { tabs, activeTab } = useGuardedTabs(INTERNAL_TRANSFER, tab);
 */
export function useGuardedTabs<T extends GuardedTab>(
  tabs: readonly T[],
  // A plain string, not one of the tab values: a strip whose selection lives in
  // the URL (`useTabParam`) is asked for a tab by whoever typed the address, so
  // resolving a value that may not be a tab at all is this hook's job.
  selected: string
): { tabs: T[]; activeTab: T['value'] | undefined } {
  const { can, canAny } = useRoles();

  const permitted = useMemo(
    () => tabs.filter(({ perm, anyOf }) => (!perm || can(perm)) && (!anyOf || canAny([...anyOf]))),
    [tabs, can, canAny]
  );

  return {
    tabs: permitted,
    // The selected tab may be one this role cannot read — the default of a
    // strip is guarded like any other tab — so it falls back to the first tab
    // that survived rather than leaving the panel blank.
    activeTab: permitted.some(({ value }) => value === selected) ? selected : permitted[0]?.value,
  };
}
