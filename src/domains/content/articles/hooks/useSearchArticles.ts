import { useContentSearchCoinArticles } from '@/api/generated/api';

import {
  mapCoinArticle,
  mapSearchArticlesInput,
  type MappedSearchArticlesInput,
} from '../mappers/search-articles.mapper';

type OriginalQueryOptions = Parameters<typeof useContentSearchCoinArticles>;

export const useSearchArticles = (
  params?: MappedSearchArticlesInput,
  options?: OriginalQueryOptions[1]
) =>
  useContentSearchCoinArticles(params ? mapSearchArticlesInput(params) : undefined, {
    query: {
      queryKey: ['content-articles', params],
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map(mapCoinArticle) ?? [],
      }),
    },
  });
