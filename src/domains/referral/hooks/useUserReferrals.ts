import { useListUserReferralsApiV1AdminUsersUserUuidReferralsGet } from 'src/api/generated/api';

import {
  mapUserReferrals,
  mapUserReferralsInput,
  type MappedUserReferralsInput,
} from '../mappers/user-referrals.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useListUserReferralsApiV1AdminUsersUserUuidReferralsGet
>;

export const useUserReferrals = (
  id?: OriginalQueryOptions[0],
  params?: MappedUserReferralsInput,
  options?: OriginalQueryOptions[2]
) =>
  useListUserReferralsApiV1AdminUsersUserUuidReferralsGet(
    id || '',
    params ? mapUserReferralsInput(params) : undefined,
    {
      query: {
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapUserReferrals) ?? [],
        }),
        enabled: !!id,
      },
    }
  );
