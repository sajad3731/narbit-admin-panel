import type {
  MappedSearchBankAccounts,
  MappedSearchBankAccountsInput,
} from '../mappers/search-bank-account.mapper';

import { useSearchBankAccountsApiV1AdminBankAccountsGet } from 'src/api/generated/api';

import {
  mapSearchBankAccounts,
  mapSearchBankAccountsInput,
} from '../mappers/search-bank-account.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchBankAccountsApiV1AdminBankAccountsGet>;

export interface UseSearchBankAccounts {
  rows: MappedSearchBankAccounts[];
  total: number;
  page: number;
  perPage: number;
}

export const useSearchBankAccounts = (
  params?: MappedSearchBankAccountsInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchBankAccountsApiV1AdminBankAccountsGet(
    params ? mapSearchBankAccountsInput(params) : undefined,
    {
      query: {
        queryKey: ['user', params?.userId, 'bank-accounts'],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapSearchBankAccounts) ?? [],
        }),
        enabled: Boolean(params?.userId),
      },
    }
  );

export type SearchBankAccountsRow = NonNullable<
  ReturnType<typeof useSearchBankAccounts>['data']
>['rows'][number];
