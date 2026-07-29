import { useUserSearchUserReferralConfigs } from '@/api/generated/api';

import { mapSearchUserReferralConfigs } from '../mappers/search-user-referral-configs.mapper';

export type OriginalQueryOptions = Parameters<typeof useUserSearchUserReferralConfigs>;

export const useSearchUserReferralConfigs = (
  id: string | undefined,
  params: OriginalQueryOptions[1],
  options?: OriginalQueryOptions[2]
) =>
  useUserSearchUserReferralConfigs(id || '', params, {
    query: {
      ...options?.query,
      select: ({ items, total }) => ({ items: items.map(mapSearchUserReferralConfigs), total }),
      enabled: Boolean(id),
    },
  });
