import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { softDeleteSiteContentApiV1AdminContentSiteSiteContentUuidDelete } from 'src/api/generated/api';

type DeleteVars = { id: string };

type UseDeleteSiteContentOptions = Omit<
  UseMutationOptions<void, any, DeleteVars, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useDeleteSiteContent = (
  onSuccess?: (data: void, variables: DeleteVars, context: unknown) => void,
  signal?: AbortSignal,
  options?: UseDeleteSiteContentOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<void, any, DeleteVars, unknown>({
    mutationKey: ['softDeleteSiteContentApiV1AdminContentSiteSiteContentUuidDelete'],
    mutationFn: ({ id }) =>
      softDeleteSiteContentApiV1AdminContentSiteSiteContentUuidDelete(id, signal).then(
        () => undefined
      ),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-site'] });
    },
    ...options,
  });
};
