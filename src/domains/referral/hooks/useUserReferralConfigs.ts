import { useListUserReferralConfigsApiV1AdminUsersUserUuidReferralConfigsGet } from 'src/api/generated/api';

import { mapUserReferralConfigs } from '../mappers/user-referral-configs.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useListUserReferralConfigsApiV1AdminUsersUserUuidReferralConfigsGet
>;

export const useUserReferralConfigs = (
  id: string | undefined,
  params: OriginalQueryOptions[1],
  options?: OriginalQueryOptions[2]
) =>
  useListUserReferralConfigsApiV1AdminUsersUserUuidReferralConfigsGet(id || '', params, {
    query: {
      ...options?.query,
      select: ({ items, total }) => ({ items: items.map(mapUserReferralConfigs), total }),
      enabled: Boolean(id),
    },
  });
