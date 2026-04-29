import type { MappedSearchKyc, MappedSearchKycInput } from '../mappers/search-kyc.mapper';

import { useSearchKycRequestsApiV1AdminKycRequestsGet } from 'src/api/generated/api';

import { mapSearchKyc } from '../mappers/search-kyc.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchKycRequestsApiV1AdminKycRequestsGet>;

export interface UseSearchKyc {
  rows: MappedSearchKyc[];
  total: number;
  page: number;
  perPage: number;
}

export const useSearchKyc = (params?: MappedSearchKycInput, options?: OriginalQueryOptions[1]) =>
  useSearchKycRequestsApiV1AdminKycRequestsGet(params, {
    query: {
      ...options?.query,
      select: ({ items, ...data }) => ({ ...data, rows: items?.map(mapSearchKyc) ?? [] }),
    },
  });

export type SearchKycRow = NonNullable<ReturnType<typeof useSearchKyc>['data']>['rows'][number];
