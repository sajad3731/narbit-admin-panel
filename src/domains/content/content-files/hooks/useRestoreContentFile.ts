import type { UseMutationOptions } from '@tanstack/react-query';
import type { ContentFileOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { restoreContentFileApiV1AdminContentFilesFileUuidRestorePost } from 'src/api/generated/api';

type RestoreVars = { id: string };

type UseRestoreContentFileOptions = Omit<
  UseMutationOptions<ContentFileOutputDTOV1, any, RestoreVars, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useRestoreContentFile = (
  onSuccess?: (data: ContentFileOutputDTOV1, variables: RestoreVars, context: unknown) => void,
  signal?: AbortSignal,
  options?: UseRestoreContentFileOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<ContentFileOutputDTOV1, any, RestoreVars, unknown>({
    mutationKey: ['restoreContentFileApiV1AdminContentFilesFileUuidRestorePost'],
    mutationFn: ({ id }) => restoreContentFileApiV1AdminContentFilesFileUuidRestorePost(id, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-files'] });
    },
    ...options,
  });
};
