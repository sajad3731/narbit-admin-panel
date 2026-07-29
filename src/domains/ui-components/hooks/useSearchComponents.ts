import { useAdminSearchUiComponentConfigs } from '@/api/generated/api';

import {
  mapSearchUiComponents,
  mapSearchUiComponentsInput,
  type MappedSearchUiComponentsInput,
} from '../mappers/search-components.mapper';

type OriginalQueryOptions = Parameters<typeof useAdminSearchUiComponentConfigs>;

export const useSearchUiComponents = (
  params?: MappedSearchUiComponentsInput,
  options?: OriginalQueryOptions[1]
) =>
  useAdminSearchUiComponentConfigs(params ? mapSearchUiComponentsInput(params) : undefined, {
    query: {
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map(mapSearchUiComponents) ?? [],
      }),
    },
  });
