import { useGetKycRequestsStatsApiV1AdminKycRequestsStatsGet } from 'src/api/generated/api';

export type OriginalQueryOptions = Parameters<
  typeof useGetKycRequestsStatsApiV1AdminKycRequestsStatsGet
>;

export const useKycStats = (options?: OriginalQueryOptions[0]) =>
  useGetKycRequestsStatsApiV1AdminKycRequestsStatsGet({
    query: {
      queryKey: ['kyc', 'stats'],
      ...options?.query,
      select: (data) => data,
    },
  });
