import { useContentSearchCoinCategories } from '@/api/generated/api';

import {
  mapCoinCategory,
  mapSearchCategoriesInput,
  type MappedSearchCategoriesInput,
} from '../mappers/search-categories.mapper';

type OriginalQueryOptions = Parameters<typeof useContentSearchCoinCategories>;

export const useSearchCategories = (
  params?: MappedSearchCategoriesInput,
  options?: OriginalQueryOptions[1]
) =>
  useContentSearchCoinCategories(params ? mapSearchCategoriesInput(params) : undefined, {
    query: {
      queryKey: ['content-categories', params],
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map(mapCoinCategory) ?? [],
      }),
    },
  });
