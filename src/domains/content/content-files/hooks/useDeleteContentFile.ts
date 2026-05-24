import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { softDeleteContentFileApiV1AdminContentFilesFileUuidDelete } from 'src/api/generated/api';

type DeleteVars = { id: string };

type UseDeleteContentFileOptions = Omit<
  UseMutationOptions<void, any, DeleteVars, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useDeleteContentFile = (
  onSuccess?: (data: void, variables: DeleteVars, context: unknown) => void,
  signal?: AbortSignal,
  options?: UseDeleteContentFileOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, DeleteVars, unknown>({
    mutationKey: ['softDeleteContentFileApiV1AdminContentFilesFileUuidDelete'],
    mutationFn: ({ id }) =>
      softDeleteContentFileApiV1AdminContentFilesFileUuidDelete(id, signal).then(() => undefined),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-files'] });
    },
    ...options,
  });
};
