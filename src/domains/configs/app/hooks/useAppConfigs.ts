import { useGetAppConfigApiV1AdminAppConfigsAppConfigUuidGet } from 'src/api/generated/api';

import { mapSearchAppConfigs } from '../mappers/search-app-configs.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetAppConfigApiV1AdminAppConfigsAppConfigUuidGet
>;

export const useMarketConfigs = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useGetAppConfigApiV1AdminAppConfigsAppConfigUuidGet(id || '', {
    query: {
      queryKey: ['app-configs', 'app-config', id],
      ...options?.query,
      select: (data) => mapSearchAppConfigs(data),
      enabled: Boolean(id),
    },
  });
