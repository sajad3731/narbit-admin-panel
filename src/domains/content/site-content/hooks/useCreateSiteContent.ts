import type { UseMutationOptions } from '@tanstack/react-query';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import {
  type SiteContentOutputDTOV1,
  createSiteContentApiV1AdminContentSitePost,
} from 'src/api/generated/api';

import {
  mapCreateSiteContentInput,
  type MappedCreateSiteContentInput,
} from '../mappers/create-site-content.mapper';

type OnSuccessCallback = (
  data: SiteContentOutputDTOV1,
  variables: MappedCreateSiteContentInput,
  context: unknown
) => void;

type UseCreateSiteContentOptions = Omit<
  UseMutationOptions<SiteContentOutputDTOV1, any, MappedCreateSiteContentInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useCreateSiteContent = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseCreateSiteContentOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<SiteContentOutputDTOV1, any, MappedCreateSiteContentInput, unknown>({
    mutationKey: ['createSiteContentApiV1AdminContentSitePost'],
    mutationFn: (rawData: MappedCreateSiteContentInput) =>
      createSiteContentApiV1AdminContentSitePost(mapCreateSiteContentInput(rawData), signal),
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-site'] });
    },
    ...options,
  });
};
