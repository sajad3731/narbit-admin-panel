import { useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';

import { getUserSearchUsersQueryOptions } from '@/api/generated/api';

import { removePhoneCountryPrefix } from '@/utils/number';

import { userKeys } from '../user.keys';
import { mapSearchUsers, mapSearchUsersInput } from '../mappers/search-users.mapper';

// ----------------------------------------------------------------------

/**
 * How long a resolved phone stays fresh. An admin filling a form re-triggers the
 * same lookup on every blur/retype, and the account behind a phone number does
 * not change mid-form — so a minute of caching removes the repeat traffic
 * without letting a genuinely new account stay invisible for long.
 */
const LOOKUP_STALE_TIME = 60 * 1000;

// ----------------------------------------------------------------------

/**
 * Resolves a phone number to the account holder's full name.
 *
 * There is no get-user-by-phone endpoint, so this rides the same search endpoint
 * the users table uses — same query root (`userKeys.list`), same mappers, so an
 * invalidation of the user domain reaches these entries too.
 *
 * Returns the imperative form on purpose: it is fed to `Field.PhoneUser` as
 * `onValidateUser`, which debounces and races its own calls and therefore cannot
 * use a declarative `useQuery`. The returned function is referentially stable,
 * which that field requires.
 *
 * @returns the account holder's full name, or `null` when no account matches.
 */
export const useLookupUserByPhone = () => {
  const queryClient = useQueryClient();

  return useCallback(
    async (phone: string): Promise<string | null> => {
      // `phone` is a partial-match filter on the backend. Asking for one row is
      // enough because the caller only ever sends a complete number.
      const params = mapSearchUsersInput({ phone, rowsPerPage: 1 });

      const { items } = await queryClient.fetchQuery({
        ...getUserSearchUsersQueryOptions(params),
        queryKey: userKeys.list(params),
        staleTime: LOOKUP_STALE_TIME,
      });

      const match = items?.[0];

      if (!match) return null;

      const user = mapSearchUsers(match);

      // The filter matches on substrings, so a partial hit could come back as a
      // different account. Both sides are normalized to `09…` before comparing,
      // which turns "contains" into the exact match this lookup promises.
      if (user.phone !== removePhoneCountryPrefix(phone)) return null;

      return user.fullName;
    },
    [queryClient]
  );
};
