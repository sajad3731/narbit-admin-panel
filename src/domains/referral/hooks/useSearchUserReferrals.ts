import { useUserSearchUserReferrals } from '@/api/generated/api';

import {
  mapSearchUserReferrals,
  mapSearchUserReferralsInput,
  type MappedSearchUserReferralsInput,
} from '../mappers/search-user-referrals.mapper';

export type OriginalQueryOptions = Parameters<typeof useUserSearchUserReferrals>;

export const useUserReferrals = (
  id?: OriginalQueryOptions[0],
  params?: MappedSearchUserReferralsInput,
  options?: OriginalQueryOptions[2]
) =>
  useUserSearchUserReferrals(id || '', params ? mapSearchUserReferralsInput(params) : undefined, {
    query: {
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        items: items?.map(mapSearchUserReferrals) ?? [],
      }),
      enabled: !!id,
    },
  });
