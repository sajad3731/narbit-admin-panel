import { useGetCoinCategoryApiV1AdminContentCategoriesCategoryUuidGet } from 'src/api/generated/api';

import { mapCoinCategory } from '../mappers/search-categories.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetCoinCategoryApiV1AdminContentCategoriesCategoryUuidGet
>;

export const useCategory = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useGetCoinCategoryApiV1AdminContentCategoriesCategoryUuidGet(id || '', {
    query: {
      queryKey: ['content-categories', 'category', id],
      ...options?.query,
      select: (data) => mapCoinCategory(data),
      enabled: Boolean(id),
    },
  });
