import { useGetCoinDescriptionApiV1AdminContentDescriptionsDescriptionUuidGet } from 'src/api/generated/api';

import { mapCoinDescription } from '../mappers/search-descriptions.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetCoinDescriptionApiV1AdminContentDescriptionsDescriptionUuidGet
>;

export const useDescription = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useGetCoinDescriptionApiV1AdminContentDescriptionsDescriptionUuidGet(id || '', {
    query: {
      queryKey: ['content-descriptions', 'description', id],
      ...options?.query,
      select: (data) => mapCoinDescription(data),
      enabled: Boolean(id),
    },
  });
