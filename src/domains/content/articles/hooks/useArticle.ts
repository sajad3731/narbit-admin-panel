import { useContentGetCoinArticle } from '@/api/generated/api';

import { mapCoinArticle } from '../mappers/search-articles.mapper';

export type OriginalQueryOptions = Parameters<typeof useContentGetCoinArticle>;

export const useArticle = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useContentGetCoinArticle(id || '', {
    query: {
      queryKey: ['content-articles', 'article', id],
      ...options?.query,
      select: (data) => mapCoinArticle(data),
      enabled: Boolean(id),
    },
  });
