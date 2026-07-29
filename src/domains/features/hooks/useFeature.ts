import { useUserGetFeature } from '@/api/generated/api';

import { mapFeature } from '@/domains/features/mappers/feature.mapper';

type OriginalQueryOptions = Parameters<typeof useUserGetFeature>;

export const useFeature = (id?: string | null, options?: OriginalQueryOptions[1]) =>
  useUserGetFeature(id ?? '', {
    query: {
      ...options?.query,
      queryKey: ['features', 'feature', id],
      select: (data) => mapFeature(data),
      enabled: Boolean(id),
    },
  });
