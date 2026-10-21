import { useUserGetUserReferralSummary } from '@/api/generated/api';

import { mapUserReferralSummary } from '../mappers/user-referral-summary.mapper';

export type OriginalQueryOptions = Parameters<typeof useUserGetUserReferralSummary>;

export const useUserReferralSummary = (id: string | undefined, options?: OriginalQueryOptions[1]) =>
  useUserGetUserReferralSummary(id || '', {
    query: {
      ...options?.query,
      select: mapUserReferralSummary,
      enabled: Boolean(id),
    },
  });
