import { useGetActiveAppConfigApiV1AdminAppConfigsActiveGet } from 'src/api/generated/api';
import { mapSearchAppConfigs } from '../mappers/search-app-configs.mapper';

type OriginalQueryOptions = Parameters<typeof useGetActiveAppConfigApiV1AdminAppConfigsActiveGet>;

export const useSearchAppConfigs = (options?: OriginalQueryOptions[0]) =>
  useGetActiveAppConfigApiV1AdminAppConfigsActiveGet({
    query: {
      queryKey: ['app-configs', 'active'],
      ...options?.query,
      select: (data) => mapSearchAppConfigs(data),
    },
  });
