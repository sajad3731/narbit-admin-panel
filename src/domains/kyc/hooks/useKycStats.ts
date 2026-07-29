import { useUserGetKycRequestsStats } from '@/api/generated/api';

export type OriginalQueryOptions = Parameters<typeof useUserGetKycRequestsStats>;

export const useKycStats = (options?: OriginalQueryOptions[0]) =>
  useUserGetKycRequestsStats({
    query: {
      queryKey: ['kyc', 'stats'],
      ...options?.query,
      select: (data) => data,
    },
  });
