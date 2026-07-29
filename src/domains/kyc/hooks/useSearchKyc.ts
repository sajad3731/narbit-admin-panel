import type { MappedSearchKycInput } from '../mappers/search-kyc.mapper';

import { useUserSearchKycRequests } from '@/api/generated/api';

import { mapSearchKyc, mapSearchKycInput } from '../mappers/search-kyc.mapper';

type OriginalQueryOptions = Parameters<typeof useUserSearchKycRequests>;

export const useSearchKyc = (params?: MappedSearchKycInput, options?: OriginalQueryOptions[1]) =>
  useUserSearchKycRequests(params ? mapSearchKycInput(params) : undefined, {
    query: {
      queryKey: ['kyc', params],
      ...options?.query,
      select: ({ items, ...data }) => ({ ...data, rows: items?.map(mapSearchKyc) ?? [] }),
    },
  });
