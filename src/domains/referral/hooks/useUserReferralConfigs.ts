import { useListUserReferralConfigsApiV1AdminUsersUserUuidReferralConfigsGet } from 'src/api/generated/api';

import { mapUserReferralConfigs } from '../mappers/user-referral-configs.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useListUserReferralConfigsApiV1AdminUsersUserUuidReferralConfigsGet
>;

export const useUserReferralConfigs = (id: string, options?: OriginalQueryOptions[1]) =>
  useListUserReferralConfigsApiV1AdminUsersUserUuidReferralConfigsGet(id, {
    query: {
      ...options?.query,
      select: (data) => data.map(mapUserReferralConfigs),
    },
  });
