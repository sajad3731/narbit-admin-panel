import { useApiRouterTypeFIATGetBankAccounts } from '@/api/generated/api';

import { mapBankAccountsConfigs } from '@/domains/bank-account/mappers/bank-accounts-configs.mapper';

export type OriginalQueryOptions = Parameters<typeof useApiRouterTypeFIATGetBankAccounts>;

export const useBankAccountsConfigs = (options?: OriginalQueryOptions[0]) =>
  useApiRouterTypeFIATGetBankAccounts({
    query: {
      ...options?.query,
      select: (data) => Object.values(data).map(mapBankAccountsConfigs),
    },
  });
