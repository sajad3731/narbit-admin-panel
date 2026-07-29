import type { UseMutationOptions } from '@tanstack/react-query';
import type { SiteContentOutputDTOV1 } from '@/api/generated/api';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { contentUpdateSiteContent } from '@/api/generated/api';

import {
  mapUpdateSiteContentInput,
  type MappedUpdateSiteContentInput,
} from '../mappers/update-site-content.mapper';

type OnSuccessCallback = (
  data: SiteContentOutputDTOV1,
  variables: MappedUpdateSiteContentInput,
  context: unknown
) => void;

type UseUpdateSiteContentOptions = Omit<
  UseMutationOptions<SiteContentOutputDTOV1, any, MappedUpdateSiteContentInput, unknown>,
  'mutationKey' | 'mutationFn' | 'onSuccess'
>;

export const useUpdateSiteContent = (
  onSuccess?: OnSuccessCallback,
  signal?: AbortSignal,
  options?: UseUpdateSiteContentOptions
) => {
  const queryClient = useQueryClient();

  return useMutation<SiteContentOutputDTOV1, any, MappedUpdateSiteContentInput, unknown>({
    mutationKey: ['contentUpdateSiteContent'],
    mutationFn: (rawData: MappedUpdateSiteContentInput) => {
      const { id, ...data } = mapUpdateSiteContentInput(rawData);
      return contentUpdateSiteContent(id, data, signal);
    },
    onSuccess: (data, variables, context) => {
      onSuccess?.(data, variables, context);
      queryClient.invalidateQueries({ queryKey: ['content-site'] });
    },
    ...options,
  });
};
