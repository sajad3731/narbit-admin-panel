import { useMarketingGetPayoutLimitConfig } from '@/api/generated/api';

import { mapPayoutLimitConfig } from '../mappers/payout-limit-config.mapper';

type OriginalQueryOptions = Parameters<typeof useMarketingGetPayoutLimitConfig>;

export const usePayoutLimitConfig = (options?: OriginalQueryOptions[0]) =>
  useMarketingGetPayoutLimitConfig({
    query: {
      queryKey: ['payout-limit-config'],
      ...options?.query,
      select: mapPayoutLimitConfig,
    },
  });
