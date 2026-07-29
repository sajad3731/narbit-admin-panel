import { useContentGetCoinCategory } from '@/api/generated/api';

import { mapCoinCategory } from '../mappers/search-categories.mapper';

export type OriginalQueryOptions = Parameters<typeof useContentGetCoinCategory>;

export const useCategory = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useContentGetCoinCategory(id || '', {
    query: {
      queryKey: ['content-categories', 'category', id],
      ...options?.query,
      select: (data) => mapCoinCategory(data),
      enabled: Boolean(id),
    },
  });
