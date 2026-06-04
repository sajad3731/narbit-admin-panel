import { useListCoinArticlesApiV1AdminContentArticlesGet } from 'src/api/generated/api';

import {
  mapCoinArticle,
  mapSearchArticlesInput,
  type MappedSearchArticlesInput,
} from '../mappers/search-articles.mapper';

type OriginalQueryOptions = Parameters<typeof useListCoinArticlesApiV1AdminContentArticlesGet>;

export const useSearchArticles = (
  params?: MappedSearchArticlesInput,
  options?: OriginalQueryOptions[1]
) =>
  useListCoinArticlesApiV1AdminContentArticlesGet(
    params ? mapSearchArticlesInput(params) : undefined,
    {
      query: {
        queryKey: ['content-articles', params],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapCoinArticle) ?? [],
        }),
      },
    }
  );
