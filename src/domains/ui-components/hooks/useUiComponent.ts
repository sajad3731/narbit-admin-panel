import { useGetUiComponentConfigApiV1AdminUiComponentConfigsUiComponentConfigUuidGet } from 'src/api/generated/api';

import { mapUiComponent } from '../mappers/ui-component.mapper';

type OriginalQueryOptions = Parameters<
  typeof useGetUiComponentConfigApiV1AdminUiComponentConfigsUiComponentConfigUuidGet
>;

export const useUiComponent = (id?: string | null, options?: OriginalQueryOptions[1]) =>
  useGetUiComponentConfigApiV1AdminUiComponentConfigsUiComponentConfigUuidGet(id ?? '', {
    query: {
      ...options?.query,
      select: (data) => mapUiComponent(data),
      enabled: Boolean(id),
    },
  });
