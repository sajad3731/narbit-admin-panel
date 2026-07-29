import type { UseMutationOptions } from '@tanstack/react-query';
import type { ContentFileOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contentRestoreContentFile } from '@/api/generated/api';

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
    mutationKey: ['contentRestoreContentFile'],
    mutationFn: ({ id }) => contentRestoreContentFile(id, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-files'] });
    },
    ...options,
  });
};
