import { useGetCoinArticleApiV1AdminContentArticlesArticleUuidGet } from 'src/api/generated/api';

import { mapCoinArticle } from '../mappers/search-articles.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetCoinArticleApiV1AdminContentArticlesArticleUuidGet
>;

export const useArticle = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useGetCoinArticleApiV1AdminContentArticlesArticleUuidGet(id || '', {
    query: {
      queryKey: ['content-articles', 'article', id],
      ...options?.query,
      select: (data) => mapCoinArticle(data),
      enabled: Boolean(id),
    },
  });
