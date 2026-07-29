import { useFiatGetPlatformBankAccountConfig } from '@/api/generated/api';

import { mapSearchPlatformBankAccounts } from '../mappers/search-platform-bank-accounts.mapper';

export type OriginalQueryOptions = Parameters<typeof useFiatGetPlatformBankAccountConfig>;

export const usePlatformBankAccounts = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useFiatGetPlatformBankAccountConfig(id || '', {
    query: {
      queryKey: ['platform-bank-accounts', 'platform-bank-account', id],
      ...options?.query,
      select: (data) => mapSearchPlatformBankAccounts(data),
      enabled: Boolean(id),
    },
  });
