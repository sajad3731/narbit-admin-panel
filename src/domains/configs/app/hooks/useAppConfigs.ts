import { useAdminGetAppConfig } from '@/api/generated/api';

import { mapSearchAppConfigs } from '../mappers/search-app-configs.mapper';

export type OriginalQueryOptions = Parameters<typeof useAdminGetAppConfig>;

export const useAppConfigs = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useAdminGetAppConfig(id || '', {
    query: {
      queryKey: ['app-configs', 'app-config', id],
      ...options?.query,
      select: (data) => mapSearchAppConfigs(data),
      enabled: Boolean(id),
    },
  });
