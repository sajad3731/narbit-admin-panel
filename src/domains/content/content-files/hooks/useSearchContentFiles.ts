import { useSearchContentFilesApiV1AdminContentFilesGet } from 'src/api/generated/api';

import {
  mapContentFile,
  mapSearchContentFilesInput,
  type MappedSearchContentFilesInput,
} from '../mappers/search-content-files.mapper';

type OriginalQueryOptions = Parameters<typeof useSearchContentFilesApiV1AdminContentFilesGet>;

export const useSearchContentFiles = (
  params?: MappedSearchContentFilesInput,
  options?: OriginalQueryOptions[1]
) =>
  useSearchContentFilesApiV1AdminContentFilesGet(
    params ? mapSearchContentFilesInput(params) : undefined,
    {
      query: {
        queryKey: ['content-files', params],
        ...options?.query,
        select: ({ items, ...data }) => ({
          ...data,
          rows: items?.map(mapContentFile) ?? [],
        }),
      },
    }
  );
