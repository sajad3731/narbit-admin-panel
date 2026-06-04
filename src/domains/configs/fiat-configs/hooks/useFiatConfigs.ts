import { useGetFiatConfigApiV1AdminFiatConfigsFiatConfigUuidGet } from 'src/api/generated/api';

import { mapSearchFiatConfigs } from '../mappers/search-fiat-configs.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetFiatConfigApiV1AdminFiatConfigsFiatConfigUuidGet
>;

export const useFiatConfigs = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useGetFiatConfigApiV1AdminFiatConfigsFiatConfigUuidGet(id || '', {
    query: {
      queryKey: ['fiat-configs', 'fiat-config', id],
      ...options?.query,
      select: (data) => mapSearchFiatConfigs(data),
      enabled: Boolean(id),
    },
  });
