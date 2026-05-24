import { useListCoinCategoriesApiV1AdminContentCategoriesGet } from 'src/api/generated/api';

import {
  mapCoinCategory,
  mapSearchCategoriesInput,
  type MappedSearchCategoriesInput,
} from '../mappers/search-categories.mapper';

type OriginalQueryOptions = Parameters<typeof useListCoinCategoriesApiV1AdminContentCategoriesGet>;

export const useSearchCategories = (
  params?: MappedSearchCategoriesInput,
  options?: OriginalQueryOptions[1]
) =>
  useListCoinCategoriesApiV1AdminContentCategoriesGet(
    params ? mapSearchCategoriesInput(params) : undefined,
    {
      query: {
        queryKey: ['content-categories', params],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapCoinCategory) ?? [],
        }),
      },
    }
  );
