import { useContentSearchSiteContents } from '@/api/generated/api';

import {
  mapSearchSiteContentsInput,
  mapSiteContent,
  type MappedSearchSiteContentsInput,
} from '../mappers/search-site-contents.mapper';

type OriginalQueryOptions = Parameters<typeof useContentSearchSiteContents>;

export const useSearchSiteContents = (
  params?: MappedSearchSiteContentsInput,
  options?: OriginalQueryOptions[1]
) =>
  useContentSearchSiteContents(params ? mapSearchSiteContentsInput(params) : undefined, {
    query: {
      queryKey: ['content-site', params],
      ...options?.query,
      select: ({ items, ...data }) => ({
        ...data,
        rows: items?.map(mapSiteContent) ?? [],
      }),
    },
  });
