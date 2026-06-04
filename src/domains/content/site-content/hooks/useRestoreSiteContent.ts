import type { UseMutationOptions } from '@tanstack/react-query';
import type { SiteContentOutputDTOV1 } from 'src/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { restoreSiteContentApiV1AdminContentSiteSiteContentUuidRestorePost } from 'src/api/generated/api';

type RestoreVars = { id: string };

type UseRestoreSiteContentOptions = Omit<
  UseMutationOptions<SiteContentOutputDTOV1, any, RestoreVars, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useRestoreSiteContent = (
  onSuccess?: (data: SiteContentOutputDTOV1, variables: RestoreVars, context: unknown) => void,
  signal?: AbortSignal,
  options?: UseRestoreSiteContentOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<SiteContentOutputDTOV1, any, RestoreVars, unknown>({
    mutationKey: ['restoreSiteContentApiV1AdminContentSiteSiteContentUuidRestorePost'],
    mutationFn: ({ id }) =>
      restoreSiteContentApiV1AdminContentSiteSiteContentUuidRestorePost(id, signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-site'] });
    },
    ...options,
  });
};
