import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { getUserSearchUsersQueryOptions } from '@/api/generated/api';

import { removePhoneCountryPrefix } from '@/utils/number';

import { userKeys } from '../user.keys';
import { mapSearchUsers, mapSearchUsersInput } from '../mappers/search-users.mapper';

// ----------------------------------------------------------------------

/** Matches `useLookupUserByPhone` — same lookup, so the same freshness. */
const LOOKUP_STALE_TIME = 60 * 1000;

export interface ResolvedUser {
  id: string;
  fullName: string;
}

/**
 * Resolves a phone number to the account itself, not just its name.
 *
 * `useLookupUserByPhone` is the display-only sibling: it answers "whose number
 * is this?" for `Field.PhoneUser`. This one is for forms that have to *send*
 * the account — a campaign sponsor, say — and therefore need the uuid the name
 * alone can't give them. Same endpoint, same cache entries, same exact-match
 * guard, so the two never disagree about who a number belongs to.
 *
 * @returns the account, or `null` when no account matches.
 */
export const useResolveUserByPhone = () => {
  const queryClient = useQueryClient();

  return useCallback(
    async (phone: string): Promise<ResolvedUser | null> => {
      const params = mapSearchUsersInput({ phone, rowsPerPage: 1 });

      const { items } = await queryClient.fetchQuery({
        ...getUserSearchUsersQueryOptions(params),
        queryKey: userKeys.list(params),
        staleTime: LOOKUP_STALE_TIME,
      });

      const match = items?.[0];

      if (!match) return null;

      const user = mapSearchUsers(match);

      // `phone_number` filters by substring, so a partial hit can be a different
      // account — normalizing both sides turns "contains" into an exact match.
      if (user.phone !== removePhoneCountryPrefix(phone)) return null;

      return { id: user.id, fullName: user.fullName };
    },
    [queryClient]
  );
};
