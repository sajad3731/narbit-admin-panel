import type {
  MappedSearchBankAccounts,
  MappedSearchBankAccountsInput,
} from '@/domains/bank-account/mappers/search-bank-account.mapper';

import { useUserSearchBankAccounts } from '@/api/generated/api';

import {
  mapSearchBankAccounts,
  mapSearchBankAccountsInput,
} from '@/domains/bank-account/mappers/search-bank-account.mapper';

type OriginalQueryOptions = Parameters<typeof useUserSearchBankAccounts>;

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
  useUserSearchBankAccounts(params ? mapSearchBankAccountsInput(params) : undefined, {
    query: {
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map(mapSearchBankAccounts) ?? [],
      }),
      enabled: Boolean(params?.userId),
    },
  });

export type SearchBankAccountsRow = NonNullable<
  ReturnType<typeof useSearchBankAccounts>['data']
>['rows'][number];
