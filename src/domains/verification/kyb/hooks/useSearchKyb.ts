import type { MappedSearchKybInput } from '../mappers/search-kyb.mapper';

import { useUserSearchLegalIdentityRequests } from '@/api/generated/api';

import { kybKeys } from '../kyb.keys';
import { mapSearchKyb, mapSearchKybInput } from '../mappers/search-kyb.mapper';

type OriginalQueryOptions = Parameters<typeof useUserSearchLegalIdentityRequests>;

export const useSearchKyb = (params?: MappedSearchKybInput, options?: OriginalQueryOptions[1]) =>
  useUserSearchLegalIdentityRequests(params ? mapSearchKybInput(params) : undefined, {
    query: {
      queryKey: kybKeys.list(params),
      ...options?.query,
      select: ({ items, ...data }) => ({ ...data, rows: items?.map(mapSearchKyb) ?? [] }),
    },
  });
