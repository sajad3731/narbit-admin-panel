import { useSearchUiElementsApiV1AdminUiComponentConfigsUiComponentConfigUuidElementsGet } from 'src/api/generated/api';

import { mapListOfElements } from '../mappers/list-of-elements.mapper';

type OriginalQueryOptions = Parameters<
  typeof useSearchUiElementsApiV1AdminUiComponentConfigsUiComponentConfigUuidElementsGet
>;

export const useSearchElements = (
  id?: OriginalQueryOptions[0],
  params?: OriginalQueryOptions[1],
  options?: OriginalQueryOptions[2]
) =>
  useSearchUiElementsApiV1AdminUiComponentConfigsUiComponentConfigUuidElementsGet(
    id || '',
    params,
    {
      query: {
        ...options?.query,
        select: ({ total, items }) => ({
          total,
          items: items.map(mapListOfElements),
        }),
        enabled: Boolean(id),
      },
    }
  );
