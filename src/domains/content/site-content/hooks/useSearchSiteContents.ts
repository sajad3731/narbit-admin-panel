import { useSearchSiteContentsApiV1AdminContentSiteGet } from 'src/api/generated/api';

import {
  mapSearchSiteContentsInput,
  mapSiteContent,
  type MappedSearchSiteContentsInput,
} from '../mappers/search-site-contents.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchSiteContentsApiV1AdminContentSiteGet>;

export const useSearchSiteContents = (
  params?: MappedSearchSiteContentsInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchSiteContentsApiV1AdminContentSiteGet(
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
