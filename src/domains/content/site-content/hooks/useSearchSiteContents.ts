import { useListSiteContentsApiV1AdminContentSiteGet } from 'src/api/generated/api';

import {
  mapSiteContent,
  mapSearchSiteContentsInput,
  type MappedSearchSiteContentsInput,
} from '../mappers/search-site-contents.mapper';

type OriginalQueryOptions = Parameters<typeof useListSiteContentsApiV1AdminContentSiteGet>;

export const useSearchSiteContents = (
  params?: MappedSearchSiteContentsInput,
  options?: OriginalQueryOptions[1]
) =>
  useListSiteContentsApiV1AdminContentSiteGet(
    params ? mapSearchSiteContentsInput(params) : undefined,
    {
      query: {
        queryKey: ['content-site', params],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapSiteContent) ?? [],
        }),
      },
    }
  );
