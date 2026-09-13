import { useFiatGetPlatformAccountsTotalBalance } from '@/api/generated/api';

import { mapPlatformAccountsTotalBalance } from '../mappers/platform-accounts-total-balance.mapper';

type OriginalQueryOptions = Parameters<typeof useFiatGetPlatformAccountsTotalBalance>;

export const usePlatformAccountsTotalBalance = (options?: OriginalQueryOptions[0]) =>
  useFiatGetPlatformAccountsTotalBalance({
    query: {
      // Under the accounts' key prefix, so toggling or editing an account refetches the total too.
      queryKey: ['platform-bank-accounts', 'total-balance'],
      ...options?.query,
      select: mapPlatformAccountsTotalBalance,
    },
  });
