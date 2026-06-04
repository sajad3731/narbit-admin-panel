import { useSearchUserReferralsApiV1AdminUsersUserUuidReferralsGet } from 'src/api/generated/api';

import {
  mapSearchUserReferrals,
  mapSearchUserReferralsInput,
  type MappedSearchUserReferralsInput,
} from '../mappers/search-user-referrals.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useSearchUserReferralsApiV1AdminUsersUserUuidReferralsGet
>;

export const useUserReferrals = (
  id?: OriginalQueryOptions[0],
  params?: MappedSearchUserReferralsInput,
  options?: OriginalQueryOptions[2]
) =>
  useSearchUserReferralsApiV1AdminUsersUserUuidReferralsGet(
    id || '',
    params ? mapSearchUserReferralsInput(params) : undefined,
    {
      query: {
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapSearchUserReferrals) ?? [],
        }),
        enabled: !!id,
      },
    }
  );
