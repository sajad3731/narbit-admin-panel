import { useSearchPlatformBankAccountConfigsApiV1AdminFiatPlatformBankAccountConfigsGet } from 'src/api/generated/api';

import {
  mapSearchPlatformBankAccounts,
  mapSearchPlatformBankAccountsInput,
  type MappedSearchPlatformBankAccountsInput,
} from '../mappers/search-platform-bank-accounts.mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchPlatformBankAccountConfigsApiV1AdminFiatPlatformBankAccountConfigsGet
>;

export const useSearchPlatformBankAccounts = (
  params?: MappedSearchPlatformBankAccountsInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchPlatformBankAccountConfigsApiV1AdminFiatPlatformBankAccountConfigsGet(
    params ? mapSearchPlatformBankAccountsInput(params) : undefined,
    {
      query: {
        queryKey: ['platform-bank-accounts', params],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapSearchPlatformBankAccounts) ?? [],
        }),
      },
    }
  );
