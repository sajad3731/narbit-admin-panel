import { useContentSearchCoinCategoryMemberships } from '@/api/generated/api';

import { mapCategoryMembership } from '../mappers/search-membership.mapper';

type OriginalQueryOptions = Parameters<typeof useContentSearchCoinCategoryMemberships>;

export const useSearchMemberships = (
  categoryId?: string | null,
  options?: OriginalQueryOptions[1]
) =>
  useContentSearchCoinCategoryMemberships(categoryId || '', {
    query: {
      queryKey: ['content-categories', 'memberships', categoryId],
      ...options?.query,
      select: ({ items }) => items?.map(mapCategoryMembership) ?? [],
      enabled: Boolean(categoryId) && (options?.query?.enabled ?? true),
    },
  });
