import { useListContentFilesApiV1AdminContentFilesGet } from 'src/api/generated/api';

import {
  mapContentFile,
  mapSearchContentFilesInput,
  type MappedSearchContentFilesInput,
} from '../mappers/search-content-files.mapper';

type OriginalQueryOptions = Parameters<typeof useListContentFilesApiV1AdminContentFilesGet>;

export const useSearchContentFiles = (
  params?: MappedSearchContentFilesInput,
  options?: OriginalQueryOptions[1]
) =>
  useListContentFilesApiV1AdminContentFilesGet(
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
