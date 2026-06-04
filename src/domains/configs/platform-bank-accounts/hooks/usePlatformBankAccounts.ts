import { useGetPlatformBankAccountConfigApiV1AdminFiatPlatformBankAccountConfigsPlatformBankAccountConfigUuidGet } from 'src/api/generated/api';

import { mapSearchPlatformBankAccounts } from '../mappers/search-platform-bank-accounts.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetPlatformBankAccountConfigApiV1AdminFiatPlatformBankAccountConfigsPlatformBankAccountConfigUuidGet
>;

export const usePlatformBankAccounts = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useGetPlatformBankAccountConfigApiV1AdminFiatPlatformBankAccountConfigsPlatformBankAccountConfigUuidGet(
    id || '',
    {
      query: {
        queryKey: ['platform-bank-accounts', 'platform-bank-account', id],
        ...options?.query,
        select: (data) => mapSearchPlatformBankAccounts(data),
        enabled: Boolean(id),
      },
    }
  );
