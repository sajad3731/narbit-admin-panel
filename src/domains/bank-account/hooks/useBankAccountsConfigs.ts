import { useGetBankAccountsApiV1AdminConfigsBankAccountsGet } from '@/api/generated/api';

import { mapBankAccountsConfigs } from '@/domains/bank-account/mappers/bank-accounts-configs.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetBankAccountsApiV1AdminConfigsBankAccountsGet
>;

export const useBankAccountsConfigs = (options?: OriginalQueryOptions[0]) =>
  useGetBankAccountsApiV1AdminConfigsBankAccountsGet({
    query: {
      ...options?.query,
      select: (data) => Object.values(data).map(mapBankAccountsConfigs),
    },
  });
