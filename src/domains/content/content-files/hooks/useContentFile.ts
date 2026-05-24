import { useGetContentFileApiV1AdminContentFilesFileUuidGet } from 'src/api/generated/api';

import { mapContentFile } from '../mappers/search-content-files.mapper';

export type OriginalQueryOptions = Parameters<
  typeof useGetContentFileApiV1AdminContentFilesFileUuidGet
>;

export const useContentFile = (
  id?: OriginalQueryOptions[0] | null,
  options?: OriginalQueryOptions[1]
) =>
  useGetContentFileApiV1AdminContentFilesFileUuidGet(id || '', {
    query: {
      queryKey: ['content-files', 'file', id],
      ...options?.query,
      select: (data) => mapContentFile(data),
      enabled: Boolean(id),
    },
  });
