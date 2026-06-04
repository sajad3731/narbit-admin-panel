import { useGetSiteContentApiV1AdminContentSiteSiteContentUuidGet } from 'src/api/generated/api';

import { mapSiteContent } from '../mappers/search-site-contents.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetSiteContentApiV1AdminContentSiteSiteContentUuidGet
>;

export const useSiteContent = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useGetSiteContentApiV1AdminContentSiteSiteContentUuidGet(id || '', {
    query: {
      queryKey: ['content-site', 'item', id],
      ...options?.query,
      select: (data) => mapSiteContent(data),
      enabled: Boolean(id),
    },
  });
