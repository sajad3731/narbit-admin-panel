import { useAdminGetUiComponentConfig } from '@/api/generated/api';

import { mapUiComponent } from '../mappers/component.mapper';

type OriginalQueryOptions = Parameters<typeof useAdminGetUiComponentConfig>;

export const useUiComponent = (id?: string | null, options?: OriginalQueryOptions[1]) =>
  useAdminGetUiComponentConfig(id ?? '', {
    query: {
      ...options?.query,
      select: (data) => mapUiComponent(data),
      enabled: Boolean(id),
    },
  });
