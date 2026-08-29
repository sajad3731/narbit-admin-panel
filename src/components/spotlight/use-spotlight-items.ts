import type { SpotlightOption } from './utils';

import { useMemo } from 'react';

import { useTranslate } from '@/locales';

import { useRoles } from '@/auth/context/use-roles';

import { SPOTLIGHT_ITEMS, SPOTLIGHT_GROUPS } from './spotlight-config';

// ----------------------------------------------------------------------

/**
 * The search index, narrowed to what the signed-in roles can actually open.
 * `can` is the same check `PermGuard` runs at the route level, so an entry that
 * survives here is guaranteed not to land on the 403 page. An entry without a
 * `permission` maps to an unguarded route and is kept for everyone.
 *
 * A destination that is a strip of independently guarded sections also has to
 * have one of those sections readable (`sections`) — reaching a page whose every
 * section is hidden is the same dead end as a 403. Groups need no filtering of
 * their own: `groupOptions` builds them from the surviving entries, so a group
 * whose destinations all dropped out is never rendered.
 */
export function useSpotlightItems(): SpotlightOption[] {
  const { t } = useTranslate(['layout', 'common']);
  const { can, canAny } = useRoles();

  return useMemo(
    () =>
      SPOTLIGHT_ITEMS.filter(
        ({ permission, sections }) =>
          (!permission || can(permission)) && (!sections || canAny([...sections]))
      ).map((item) => {
        const group = SPOTLIGHT_GROUPS[item.group];

        return {
          ...item,
          label: t(item.titleKey, { defaultValue: item.title }),
          groupLabel: t(group.titleKey, { defaultValue: group.title }),
        };
      }),
    [can, canAny, t]
  );
}
