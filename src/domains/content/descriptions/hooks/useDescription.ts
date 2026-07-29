import { useContentGetCoinDescription } from '@/api/generated/api';

import { mapCoinDescription } from '../mappers/search-descriptions.mapper';

export type OriginalQueryOptions = Parameters<typeof useContentGetCoinDescription>;

export const useDescription = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useContentGetCoinDescription(id || '', {
    query: {
      queryKey: ['content-descriptions', 'description', id],
      ...options?.query,
      select: (data) => mapCoinDescription(data),
      enabled: Boolean(id),
    },
  });
