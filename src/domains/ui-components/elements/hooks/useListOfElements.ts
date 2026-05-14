import { useListUiElementsApiV1AdminUiComponentConfigsUiComponentConfigUuidElementsGet } from 'src/api/generated/api';

import { elementsGrouper, mapListOfElements } from '../mappers/list-of-elements.mapper';

type OriginalQueryOptions = Parameters<
  typeof useListUiElementsApiV1AdminUiComponentConfigsUiComponentConfigUuidElementsGet
>;

export const useListOfElements = (
  id?: OriginalQueryOptions[0],
  params?: OriginalQueryOptions[1],
  options?: OriginalQueryOptions[2]
) =>
  useListUiElementsApiV1AdminUiComponentConfigsUiComponentConfigUuidElementsGet(id || '', params, {
    query: {
      ...options?.query,
      select: (data) => {
        const mapped = data.map(mapListOfElements) ?? [];
        return {
          all: mapped,
          grouped: elementsGrouper(mapped),
        };
      },
      enabled: !!id,
    },
  });
