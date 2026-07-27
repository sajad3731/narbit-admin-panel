import { useSearchCoinCategoryMembershipsApiV1AdminContentCategoriesCategoryUuidMembershipsGet } from '@/api/generated/api';

import { mapCategoryMembership } from '../mappers/search-membership.mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchCoinCategoryMembershipsApiV1AdminContentCategoriesCategoryUuidMembershipsGet
>;

export const useSearchMemberships = (
  categoryId?: string | null,
  options?: OriginalQueryOptions[1]
) =>
  useSearchCoinCategoryMembershipsApiV1AdminContentCategoriesCategoryUuidMembershipsGet(
    categoryId || '',
    {
      query: {
        queryKey: ['content-categories', 'memberships', categoryId],
        ...options?.query,
        select: ({ items }) => items?.map(mapCategoryMembership) ?? [],
        enabled: Boolean(categoryId) && (options?.query?.enabled ?? true),
      },
    }
  );
