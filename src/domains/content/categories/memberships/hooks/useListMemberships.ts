import { useListCoinCategoryMembershipsApiV1AdminContentCategoriesCategoryUuidMembershipsGet } from 'src/api/generated/api';

import { mapCategoryMembership } from '../mappers/membership.mapper';

type OriginalQueryOptions = Parameters<
  typeof useListCoinCategoryMembershipsApiV1AdminContentCategoriesCategoryUuidMembershipsGet
>;

export const useListMemberships = (categoryId?: string | null, options?: OriginalQueryOptions[1]) =>
  useListCoinCategoryMembershipsApiV1AdminContentCategoriesCategoryUuidMembershipsGet(
    categoryId || '',
    {
      query: {
        queryKey: ['content-categories', 'memberships', categoryId],
        ...options?.query,
        select: ({ items }) => items?.map(mapCategoryMembership) ?? [],
        enabled: Boolean(categoryId),
      },
    }
  );
