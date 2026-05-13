import { useSearchUiComponentConfigsApiV1AdminUiComponentConfigsGet } from 'src/api/generated/api';

import {
  mapSearchUiComponents,
  mapSearchUiComponentsInput,
  type MappedSearchUiComponentsInput,
} from '../mappers/search-ui-components-mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchUiComponentConfigsApiV1AdminUiComponentConfigsGet
>;

export const useSearchUiComponents = (
  params?: MappedSearchUiComponentsInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchUiComponentConfigsApiV1AdminUiComponentConfigsGet(
    params ? mapSearchUiComponentsInput(params) : undefined,
    {
      query: {
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapSearchUiComponents) ?? [],
        }),
      },
    }
  );
