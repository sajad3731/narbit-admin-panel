import type { MappedSearchKycInput } from '../mappers/search-kyc.mapper';

import { useSearchKycRequestsApiV1AdminKycRequestsGet } from 'src/api/generated/api';

import { mapSearchKyc, mapSearchKycInput } from '../mappers/search-kyc.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchKycRequestsApiV1AdminKycRequestsGet>;

export const useSearchKyc = (params?: MappedSearchKycInput, options?: OriginalQueryOptions[1]) =>
  useSearchKycRequestsApiV1AdminKycRequestsGet(params ? mapSearchKycInput(params) : undefined, {
    query: {
      queryKey: ['kyc', params],
      ...options?.query,
      select: ({ items, ...data }) => ({ ...data, rows: items?.map(mapSearchKyc) ?? [] }),
    },
  });
